<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\ItrFiling;
use App\Models\AgentRequest;
use App\Models\Document;
use Illuminate\Support\Facades\Storage;

class PastItrFilingSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();

        if ($users->isEmpty()) {
            return;
        }

        foreach ($users as $user) {
            $userDir = "itr_returns/{$user->id}";
            Storage::disk('local')->makeDirectory($userDir);

            // 1. Past Self-Filing: AY 2025-26 (ITR-1 Sahaj)
            $ack2025 = "ACK/2025-26/" . mt_rand(100000000000, 999999999999);
            $selfComp = [
                'gross_total_income' => 1180000,
                'salary_income' => 1120000,
                'other_income' => 60000,
                'sec80c' => 150000,
                'sec80d' => 25000,
                'total_deductions' => 175000,
                'taxable_income' => 1005000,
                'base_tax' => 78500,
                'final_tax' => 78500,
                'tds_total' => 92000,
                'refund_amount' => 13500,
                'payable_amount' => 0,
                'chosen_regime' => 'New Tax Regime (Sec 115BAC)',
                'filing_type' => 'original',
                'filing_section' => '139(1)',
            ];

            ItrFiling::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'assessment_year' => '2025-26',
                ],
                [
                    'itr_form_type' => 'ITR-1',
                    'filing_type' => 'original',
                    'filing_section' => '139(1)',
                    'total_income' => 1180000,
                    'total_tax_liability' => 78500,
                    'total_tds_claimed' => 92000,
                    'refund_or_payable' => 13500,
                    'status' => 'filed',
                    'acknowledgement_number' => $ack2025,
                    'computation_summary' => $selfComp,
                    'filed_at' => '2025-07-22 14:32:00',
                ]
            );

            // Document Vault entry for Self-Filing AY 2025-26
            $pdf2025Path = "{$userDir}/ITR-V_2025-26.pdf";
            Storage::disk('local')->put($pdf2025Path, "%PDF-1.4 Mock ITR-V for AY 2025-26 user {$user->id}");

            Document::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'assessment_year' => '2025-26',
                    'type' => 'itr_return',
                ],
                [
                    'title' => "ITR-V Acknowledgement - AY 2025-26 ({$ack2025})",
                    'source' => 'self_filing',
                    'original_filename' => "ITR-V_AY2025-26_{$user->pan}.pdf",
                    'stored_path' => $pdf2025Path,
                    'mime_type' => 'application/pdf',
                    'size_bytes' => 64500,
                    'checksum_sha256' => hash('sha256', "itr_2025_{$user->id}"),
                    'parsed_data' => [
                        'acknowledgement_number' => $ack2025,
                        'form_type' => 'ITR-1',
                        'filing_type' => 'original',
                        'filing_section' => '139(1)',
                        'gross_income' => 1180000,
                        'total_tax' => 78500,
                        'refund_credited' => 13500,
                        'regime' => 'New Tax Regime (Sec 115BAC)',
                        'filed_at' => '2025-07-22',
                    ],
                ]
            );

            // 2. Past CA-Filing: AY 2024-25 (ITR-2 Capital Gains & Equity)
            $ack2024 = "ACK/2024-25/" . mt_rand(100000000000, 999999999999);
            $caComp = [
                'gross_total_income' => 1640000,
                'salary_income' => 1380000,
                'capital_gains' => ['stcg' => 140000, 'ltcg' => 120000],
                'other_income' => 40000,
                'taxable_income' => 1490000,
                'base_tax' => 168000,
                'final_tax' => 168000,
                'tds_total' => 182500,
                'refund_amount' => 14500,
                'payable_amount' => 0,
                'chosen_regime' => 'Old Tax Regime (With Sec 80C & Sec 112A Exemptions)',
                'ca_signoff' => [
                    'ca_name' => 'CA Rajesh Sharma',
                    'membership_no' => 'FCA #048291',
                    'firm' => 'Sharma & Associates Chartered Accountants',
                    'certified_at' => '2024-07-26',
                ],
            ];

            // Check if past CA request already exists
            $existingCa = AgentRequest::where('user_id', $user->id)
                ->where('assessment_year', '2024-25')
                ->first();

            if (!$existingCa) {
                AgentRequest::create([
                    'user_id' => $user->id,
                    'assessment_year' => '2024-25',
                    'service_type' => 'Capital Gains & Salary Return (ITR-2)',
                    'status' => 'completed',
                    'acknowledgement_number' => $ack2024,
                    'onboarding_complete' => true,
                    'payment_status' => 'paid',
                    'details' => [
                        'taxpayer_type' => 'Individual',
                        'filing_info' => ['pan' => $user->pan ?? 'ABCDE1234F', 'income_sources' => ['Salary', 'Capital Gains', 'Interest']],
                        'customer_documents' => [
                            ['name' => 'Form16_FY23-24.pdf', 'verified' => true],
                            ['name' => 'Zerodha_TaxPnl_2023-24.pdf', 'verified' => true],
                        ],
                        'prepared_computation' => $caComp,
                        'ca_certified' => true,
                    ],
                    'completed_at' => '2024-07-28 16:45:00',
                ]);
            }

            // Document Vault entry for CA-Filed AY 2024-25
            $pdf2024Path = "{$userDir}/ITR-V_2024-25_CA_Certified.pdf";
            Storage::disk('local')->put($pdf2024Path, "%PDF-1.4 Mock CA Certified ITR-2 for AY 2024-25 user {$user->id}");

            Document::updateOrCreate(
                [
                    'user_id' => $user->id,
                    'assessment_year' => '2024-25',
                    'type' => 'itr_return',
                ],
                [
                    'title' => "CA Certified ITR-2 Return - AY 2024-25 ({$ack2024})",
                    'source' => 'hire_ca',
                    'original_filename' => "ITR2_CA_Certified_AY2024-25.pdf",
                    'stored_path' => $pdf2024Path,
                    'mime_type' => 'application/pdf',
                    'size_bytes' => 112000,
                    'checksum_sha256' => hash('sha256', "itr_2024_{$user->id}"),
                    'parsed_data' => [
                        'acknowledgement_number' => $ack2024,
                        'form_type' => 'ITR-2',
                        'filing_type' => 'original',
                        'filing_section' => '139(1)',
                        'gross_income' => 1640000,
                        'total_tax' => 168000,
                        'refund_credited' => 14500,
                        'ca_name' => 'CA Rajesh Sharma (FCA #048291)',
                        'regime' => 'Old Tax Regime (With Sec 80C & Sec 112A Exemptions)',
                        'filed_at' => '2024-07-28',
                    ],
                ]
            );
        }
    }
}

