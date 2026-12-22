<?php

namespace App\Services\AIS;

use Illuminate\Support\Facades\Http;

/**
 * Finhub (Habilelabs) AIS API integration.
 *
 * Step 1: POST /v1/create-client (username, password) -> returns clientId
 * Step 2: POST /v1/download-ais (clientId, financialYear) -> returns AIS PDF & metadata
 */
class RealAISProvider implements AISProviderInterface
{
    private string $baseUrl;
    private string $apiKey;
    private string $apiSecret;

    public function __construct()
    {
        $this->baseUrl = rtrim((string) config('services.ais.base_url', 'https://api-tejas-stage.finhub.habilelabs.io/v1'), '/');
        $this->apiKey = (string) config('services.ais.api_key', '');
        $this->apiSecret = (string) config('services.ais.api_secret', '');
    }

    private function authHeaders(): array
    {
        return [
            'api_key' => $this->apiKey,
            'api_secret' => $this->apiSecret,
            'Accept' => 'application/json',
            'Content-Type' => 'application/json',
        ];
    }

    /**
     * Step 1: Authenticate / create client on Finhub to obtain a clientId.
     */
    public function createClient(string $username, string $password): array
    {
        $response = Http::withHeaders($this->authHeaders())
            ->timeout(30)
            ->post("{$this->baseUrl}/create-client", [
                'username' => $username,
                'password' => $password,
            ]);

        $data = $response->json();
        if (! is_array($data)) {
            $data = ['message' => $response->body()];
        }

        return [
            'ok' => $response->successful() && ! empty($data['clientId']),
            'http_status' => $response->status(),
            'data' => $data,
        ];
    }

    /**
     * Step 2: Fetch AIS statement using the clientId and financialYear (e.g. "2022-23").
     */
    public function downloadAis(string $clientId, string $financialYear): array
    {
        $response = Http::withHeaders($this->authHeaders())
            ->timeout(60)
            ->post("{$this->baseUrl}/download-ais", [
                'clientId' => $clientId,
                'financialYear' => $financialYear,
            ]);

        $data = $response->json();
        if (! is_array($data)) {
            $data = ['message' => $response->body()];
        }

        // If Finhub returns a JSON AIS file URL (fileType === 'json' or .json URL), fetch its contents
        if ($response->successful() && ! empty($data['success'])) {
            if (! empty($data['sections']) || ! empty($data['general_information'])) {
                $data['ais_json'] = $data;
            } elseif (! empty($data['aisData']) && is_array($data['aisData'])) {
                $data['ais_json'] = $data['aisData'];
            } elseif (! empty($data['aisFile']) && is_string($data['aisFile'])) {
                $fileType = strtolower((string) ($data['fileType'] ?? ''));
                $path = strtolower((string) (parse_url($data['aisFile'], PHP_URL_PATH) ?? ''));
                if ($fileType === 'json' || str_ends_with($path, '.json')) {
                    try {
                        $jsonResp = Http::timeout(30)->get($data['aisFile']);
                        if ($jsonResp->successful()) {
                            $parsed = $jsonResp->json();
                            if (is_array($parsed)) {
                                $data['ais_json'] = $parsed;
                            }
                        }
                    } catch (\Throwable $e) {
                        // Keep aisFile URL even if remote JSON download fails
                    }
                }
            }
        }

        return [
            'ok' => $response->successful() && ! empty($data['success']),
            'http_status' => $response->status(),
            'data' => $data,
        ];
    }

    /**
     * Step 2B: Fetch Form 26AS / TDS statements using clientId.
     */
    public function download26As(string $clientId): array
    {
        $response = Http::withHeaders($this->authHeaders())
            ->timeout(60)
            ->post("{$this->baseUrl}/download-26as", [
                'clientId' => $clientId,
            ]);

        $data = $response->json();
        if (! is_array($data)) {
            $data = ['message' => $response->body()];
        }

        return [
            'ok' => $response->successful() && ! empty($data['success']),
            'http_status' => $response->status(),
            'data' => $data,
        ];
    }

    /**
     * Step 2C: Fetch filed ITRs and status timeline using clientId.
     */
    public function downloadItr(string $clientId): array
    {
        $response = Http::withHeaders($this->authHeaders())
            ->timeout(60)
            ->post("{$this->baseUrl}/download-itr", [
                'clientId' => $clientId,
            ]);

        $data = $response->json();
        if (! is_array($data)) {
            $data = ['message' => $response->body()];
        }

        if ($response->successful() && ! empty($data['success']) && ! empty($data['filedItrs'][0]['downloadLink'])) {
            $link = (string) $data['filedItrs'][0]['downloadLink'];
            if (str_contains(strtolower($link), '.json')) {
                try {
                    $itrJsonResp = Http::timeout(30)->get($link);
                    if ($itrJsonResp->successful()) {
                        $parsedItr = $itrJsonResp->json();
                        if (is_array($parsedItr)) {
                            $data['latest_itr_json'] = $parsedItr;
                        }
                    }
                } catch (\Throwable $e) {
                    // Keep downloadLink even if S3 JSON fetch fails
                }
            }
        }

        return [
            'ok' => $response->successful() && ! empty($data['success']),
            'http_status' => $response->status(),
            'data' => $data,
        ];
    }

    /**
     * Parse an Income Tax AIS JSON document (with general_information & sections)
     * into structured arrays for AisDataSnapshot and frontend Step 3 display.
     */
    public static function parseAisJsonToStructured(array $aisJson): array
    {
        $generalInfo = $aisJson['general_information'][0] ?? [];
        $sections = $aisJson['sections'] ?? [];

        $salaryData = [];
        $tdsData = [];
        $interestData = [];
        $dividendData = [];
        $capitalGainsData = [];
        $cgSummary = [
            'stcg' => 0,
            'stcg_sale_value' => 0,
            'stcg_cost' => 0,
            'ltcg' => 0,
            'ltcg_sale_value' => 0,
            'ltcg_cost' => 0,
            'ltcg_items' => [],
        ];
        $otherData = [];
        $sftData = [];

        foreach ($sections as $section) {
            $key = $section['key'] ?? '';
            $elements = $section['elements'] ?? [];

            foreach ($elements as $el) {
                $title = trim((string) ($el['title'] ?? ''));
                $summaries = $el['summary'] ?? [];
                $details = $el['details'] ?? [];

                if (empty($summaries) && empty($details)) {
                    continue;
                }

                if ($key === 'tdsTcs') {
                    // Sum actual tax deducted from details if present (never treat gross amount_paid as TDS)
                    $detailsTds = 0.0;
                    foreach ($details as $det) {
                        $detTds = $det['tax_deducted'] ?? $det['tds_deducted'] ?? $det['amount_deducted'] ?? $det['tax_deposited'] ?? 0;
                        $detailsTds += (float) str_replace(',', '', (string) $detTds);
                    }
                    foreach ($summaries as $sum) {
                        $amount = (float) str_replace(',', '', (string) ($sum['amount'] ?? 0));
                        $desc = (string) ($sum['information_description'] ?? $title);
                        $source = (string) ($sum['information_source'] ?? '');
                        $code = (string) ($sum['information_code'] ?? 'TDS');
                        $tan = '';
                        if (preg_match('/\(([A-Z]{4}[0-9]{5}[A-Z])\)/i', $source, $tanMatch)) {
                            $tan = strtoupper($tanMatch[1]);
                        }
                        $isSalary = stripos($desc, 'salary') !== false || stripos($code, '192') !== false;

                        if ($isSalary) {
                            $salaryData[] = [
                                'employer' => trim(preg_replace('/\s*\([A-Z0-9]+\)\s*$/i', '', $source)) ?: $source,
                                'tan' => $tan,
                                'gross_salary' => $amount,
                                'tds_deducted' => $detailsTds,
                            ];
                        } else {
                            $tdsData[] = [
                                'info_code' => $code,
                                'tan' => $tan,
                                'deductor' => trim(preg_replace('/\s*\([A-Z0-9]+\)\s*$/i', '', $source)) ?: $source,
                                'section' => $code,
                                'amount_paid' => $amount,
                                'tds_deducted' => $detailsTds,
                                'amount' => $detailsTds,
                                'description' => $desc,
                                'details' => $details,
                            ];
                            if (stripos($desc, 'dividend') !== false || (stripos($code, '194') === 0 && stripos($code, '194A') === false)) {
                                $dividendData[] = [
                                    'info_code' => $code,
                                    'source' => $source,
                                    'description' => $desc,
                                    'amount' => $amount,
                                ];
                            }
                        }
                    }
                } elseif ($key === 'sft') {
                    foreach ($summaries as $idx => $sum) {
                        $amount = (float) str_replace(',', '', (string) ($sum['amount'] ?? 0));
                        $desc = (string) ($sum['information_description'] ?? $title);
                        $source = (string) ($sum['information_source'] ?? '');
                        $code = (string) ($sum['information_code'] ?? 'SFT');
                        $detail = $details[$idx] ?? ($details[0] ?? []);

                        $sftItem = [
                            'info_code' => $code,
                            'title' => $title,
                            'description' => $desc,
                            'source' => $source,
                            'count' => $sum['count'] ?? 1,
                            'amount' => $amount,
                            'details' => $details,
                        ];
                        $sftData[] = $sftItem;

                        if (
                            stripos($title, 'interest') !== false ||
                            stripos($desc, 'interest') !== false ||
                            stripos($code, 'SFT-016') !== false ||
                            stripos($code, 'SFT-005') !== false
                        ) {
                            $interestData[] = [
                                'info_code' => $code,
                                'source' => $source,
                                'type' => $title ?: $desc,
                                'account_number' => $detail['account_number'] ?? '',
                                'account_type' => $detail['account_type'] ?? '',
                                'reported_on' => $detail['reported_on'] ?? '',
                                'status' => $detail['status'] ?? 'Active',
                                'amount' => isset($detail['interest_amount'])
                                    ? (float) str_replace(',', '', (string) $detail['interest_amount'])
                                    : $amount,
                            ];
                        } elseif (stripos($title, 'dividend') !== false || stripos($desc, 'dividend') !== false) {
                            $dividendData[] = [
                                'info_code' => $code,
                                'source' => $source,
                                'description' => $desc,
                                'amount' => $amount,
                            ];
                        } elseif (
                            stripos($title, 'sale of securities') !== false ||
                            stripos($desc, 'sale of ') !== false ||
                            (preg_match('/^SFT-?1[78]/i', $code) && stripos($code, 'Pur') === false)
                        ) {
                            // SFT-17-OTU (Other Units like Silver ETF) is not Equity/Equity MF u/s 111A STT
                            if (stripos($code, 'OTU') !== false) {
                                $capitalGainsData[] = $sftItem;
                                continue;
                            }
                            $stSale = 0.0;
                            $stCost = 0.0;
                            $ltSale = 0.0;
                            $ltCost = 0.0;
                            foreach ($details as $det) {
                                if (isset($det['status']) && strcasecmp((string) $det['status'], 'Active') !== 0) {
                                    continue;
                                }
                                $sale = (float) str_replace(',', '', (string) ($det['sales_consideration'] ?? 0));
                                $cost = (float) str_replace(',', '', (string) ($det['cost_of_acquisition'] ?? 0));
                                $assetType = strtolower((string) ($det['asset_type'] ?? ''));
                                if (str_contains($assetType, 'long')) {
                                    $ltSale += $sale;
                                    $ltCost += $cost;
                                } else {
                                    $stSale += $sale;
                                    $stCost += $cost;
                                }
                            }
                            $stGain = round($stSale) - round($stCost);
                            $ltGain = round($ltSale) - round($ltCost);
                            $cgSummary['stcg_sale_value'] += round($stSale);
                            $cgSummary['stcg_cost'] += round($stCost);
                            $cgSummary['stcg'] += $stGain;
                            $cgSummary['ltcg_sale_value'] += round($ltSale);
                            $cgSummary['ltcg_cost'] += round($ltCost);
                            $cgSummary['ltcg'] += $ltGain;

                            foreach ($details as $det) {
                                if (isset($det['status']) && strcasecmp((string) $det['status'], 'Active') !== 0) {
                                    continue;
                                }
                                if (str_contains(strtolower((string) ($det['asset_type'] ?? '')), 'long')) {
                                    $itemSale = round((float) str_replace(',', '', (string) ($det['sales_consideration'] ?? 0)));
                                    $itemCost = round((float) str_replace(',', '', (string) ($det['cost_of_acquisition'] ?? 0)));
                                    $cgSummary['ltcg_items'][] = [
                                        'isin' => (string) ($det['isin'] ?? $det['isin_code'] ?? ''),
                                        'share_name' => (string) ($det['name_of_security'] ?? $det['security_name'] ?? $det['scrip_name'] ?? ''),
                                        'sale_value' => $itemSale,
                                        'cost' => $itemCost,
                                        'balance' => $itemSale - $itemCost,
                                    ];
                                }
                            }

                            $sftItem['stcg'] = $stGain;
                            $sftItem['ltcg'] = $ltGain;
                            $capitalGainsData[] = $sftItem;
                        }
                    }
                } else {
                    foreach ($summaries as $sum) {
                        $amount = (float) str_replace(',', '', (string) ($sum['amount'] ?? 0));
                        $otherData[] = [
                            'section_key' => $key,
                            'info_code' => $sum['information_code'] ?? $key,
                            'description' => $sum['information_description'] ?? $title,
                            'source' => $sum['information_source'] ?? '',
                            'amount' => $amount,
                            'details' => $details,
                        ];
                    }
                }
            }
        }

        return [
            'has_real_ais_json' => true,
            'general_information' => $generalInfo,
            'sections' => $sections,
            'salary_data' => $salaryData,
            'tds_data' => $tdsData,
            'interest_income_data' => $interestData,
            'dividend_data' => $dividendData,
            'capital_gains_data' => $capitalGainsData,
            'capital_gains_summary' => $cgSummary,
            'other_income_data' => $otherData,
            'sft_data' => $sftData,
        ];
    }

    public function initiateConnection(string $pan, string $assessmentYear): array
    {
        return [
            'redirect_url' => url('/connect-itr'),
            'reference' => $pan,
        ];
    }

    public function checkConnectionStatus(string $reference): array
    {
        return [
            'status' => 'connected',
            'connection_token' => $reference,
        ];
    }

    public function fetchAIS(string $connectionToken, string $assessmentYear): array
    {
        $result = $this->downloadAis($connectionToken, $assessmentYear);

        return $result['data'] ?? [];
    }

    public function fetch26AS(string $connectionToken, string $assessmentYear): array
    {
        $result = $this->download26As($connectionToken);

        return $result['data'] ?? [];
    }

    public function fetchPrefill(string $connectionToken, string $assessmentYear): array
    {
        return [];
    }
}
