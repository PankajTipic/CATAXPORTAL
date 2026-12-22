<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AisConnection;
use App\Models\AisDataSnapshot;
use App\Services\AIS\AISProviderFactory;
use App\Services\AIS\RealAISProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AisConnectionController extends Controller
{
    /**
     * Step 1: Start the consent flow. Frontend redirects the user to
     * `redirect_url`. We NEVER accept a govt-portal password here.
     */
    public function initiate(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'assessment_year' => ['required', 'regex:/^[0-9]{4}-[0-9]{2}$/'],
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $profile = $user->taxProfile;

        if (! $profile) {
            return response()->json(['message' => 'Please complete your tax profile (PAN, DOB) before connecting.'], 422);
        }

        $provider = AISProviderFactory::make();
        $result = $provider->initiateConnection($profile->pan, $request->assessment_year);

        $connection = AisConnection::create([
            'user_id' => $user->id,
            'provider' => config('services.ais.provider', 'mock'),
            'status' => 'pending',
            'connection_reference' => $result['reference'],
            'assessment_year' => $request->assessment_year,
        ]);

        return response()->json([
            'message' => 'Redirect the user to complete authentication on the official portal.',
            'redirect_url' => $result['redirect_url'],
            'connection_id' => $connection->id,
        ]);
    }

    /**
     * Step 2: Poll/confirm connection status after the user completes
     * authentication on the government/ERI-hosted page.
     */
    public function checkStatus(Request $request, AisConnection $connection)
    {
        $this->authorizeOwnership($request, $connection);

        $provider = AISProviderFactory::make();
        $result = $provider->checkConnectionStatus($connection->connection_reference);

        $connection->status = $result['status'];
        if ($result['status'] === 'connected') {
            $connection->connected_at = now();
            $connection->expires_at = now()->addHours(1); // short-lived, re-auth required after
            // connection_reference is replaced by the opaque access token for subsequent calls
            $connection->connection_reference = $result['connection_token'];
        }
        $connection->save();

        return response()->json($connection);
    }

    /**
     * Step 3: Once connected, pull AIS/26AS and cache a snapshot.
     */
    public function fetchData(Request $request, AisConnection $connection)
    {
        $this->authorizeOwnership($request, $connection);

        if ($connection->status !== 'connected') {
            return response()->json(['message' => 'Connection is not active. Please reconnect.'], 422);
        }

        $provider = AISProviderFactory::make();
        $ais = $provider->fetchAIS($connection->connection_reference, $connection->assessment_year);
        $form26as = $provider->fetch26AS($connection->connection_reference, $connection->assessment_year);

        $snapshot = AisDataSnapshot::updateOrCreate(
            ['user_id' => $request->user()->id, 'assessment_year' => $connection->assessment_year],
            [
                'ais_connection_id' => $connection->id,
                'salary_data' => $ais['salary_data'] ?? [],
                'tds_data' => $ais['tds_data'] ?? [],
                'interest_income_data' => $ais['interest_income_data'] ?? [],
                'other_income_data' => $ais['other_income_data'] ?? [],
                'sft_data' => $ais['sft_data'] ?? [],
                'raw_response' => ['ais' => $ais, 'form26as' => $form26as],
                'fetched_at' => now(),
            ]
        );

        return response()->json($snapshot);
    }

    /**
     * Finhub Step 1: Create client / authenticate with IT portal username & password
     * to obtain a real-time `clientId`.
     */
    public function createClient(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
            'financial_year' => ['nullable', 'regex:/^[0-9]{4}-[0-9]{2}$/'],
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $provider = new RealAISProvider();
        $result = $provider->createClient(
            $request->input('username'),
            $request->input('password')
        );

        $data = $result['data'];
        if (! $result['ok']) {
            $statusCode = $result['http_status'] >= 400 ? $result['http_status'] : 422;

            return response()->json([
                'success' => false,
                'message' => $data['error'] ?? $data['message'] ?? 'Failed to authenticate client.',
                'response' => $data,
            ], $statusCode);
        }

        $financialYear = $request->input('financial_year', '2022-23');
        $connection = AisConnection::create([
            'user_id' => $request->user()->id,
            'provider' => 'finhub',
            'status' => 'connected',
            'connection_reference' => $data['clientId'],
            'assessment_year' => $financialYear,
            'connected_at' => now(),
            'expires_at' => now()->addHours(1),
        ]);

        return response()->json([
            'success' => true,
            'connection_id' => $connection->id,
            'clientId' => $data['clientId'],
            'response' => $data,
        ]);
    }

    /**
     * Finhub Step 2: Fetch AIS statement using the `clientId` and `financialYear`.
     */
    public function downloadAis(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'client_id' => ['required', 'string'],
            'financial_year' => ['required', 'regex:/^[0-9]{4}-[0-9]{2}$/'],
            'connection_id' => ['nullable', 'integer'],
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $clientId = $request->input('client_id');
        $financialYear = $request->input('financial_year');

        $connection = null;
        if ($request->filled('connection_id')) {
            $connection = AisConnection::find($request->input('connection_id'));
            if ($connection) {
                $this->authorizeOwnership($request, $connection);
            }
        }
        if (! $connection) {
            $connection = AisConnection::where('user_id', $user->id)
                ->where('connection_reference', $clientId)
                ->latest()
                ->first();
        }

        $provider = new RealAISProvider();
        $result = $provider->downloadAis($clientId, $financialYear);
        $data = $result['data'];

        if (! $result['ok']) {
            $statusCode = $result['http_status'] >= 400 ? $result['http_status'] : 422;

            return response()->json([
                'success' => false,
                'message' => $data['error'] ?? $data['message'] ?? 'Failed to fetch AIS data.',
                'response' => $data,
            ], $statusCode);
        }

        $existingSnapshot = AisDataSnapshot::where('user_id', $user->id)
            ->where('assessment_year', $financialYear)
            ->first();

        $rawResponse = $existingSnapshot?->raw_response ?? [];
        $rawResponse['finhub_ais'] = $data;

        $parsed = ! empty($data['ais_json']) && is_array($data['ais_json'])
            ? RealAISProvider::parseAisJsonToStructured($data['ais_json'])
            : null;
        if ($parsed) {
            $rawResponse['finhub_ais_json'] = $data['ais_json'];
            $rawResponse['ais'] = array_merge($rawResponse['ais'] ?? [], $parsed);
        }

        $snapshot = AisDataSnapshot::updateOrCreate(
            ['user_id' => $user->id, 'assessment_year' => $financialYear],
            [
                'ais_connection_id' => $connection?->id,
                'salary_data' => $parsed ? $parsed['salary_data'] : ($existingSnapshot?->salary_data ?? []),
                'tds_data' => $parsed ? $parsed['tds_data'] : ($existingSnapshot?->tds_data ?? []),
                'interest_income_data' => $parsed ? $parsed['interest_income_data'] : ($existingSnapshot?->interest_income_data ?? []),
                'other_income_data' => $parsed ? $parsed['other_income_data'] : ($existingSnapshot?->other_income_data ?? []),
                'sft_data' => $parsed ? $parsed['sft_data'] : ($existingSnapshot?->sft_data ?? []),
                'raw_response' => $rawResponse,
                'fetched_at' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'response' => $data,
            'parsed_ais' => $parsed,
            'snapshot' => $snapshot,
        ]);
    }

    /**
     * Finhub Step 2B: Fetch Form 26AS / TDS statements using `clientId`.
     */
    public function download26As(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'client_id' => ['required', 'string'],
            'financial_year' => ['nullable', 'regex:/^[0-9]{4}-[0-9]{2}$/'],
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $clientId = $request->input('client_id');

        $provider = new RealAISProvider();
        $result = $provider->download26As($clientId);
        $data = $result['data'];

        if (! $result['ok']) {
            $statusCode = $result['http_status'] >= 400 ? $result['http_status'] : 422;

            return response()->json([
                'success' => false,
                'message' => $data['error'] ?? $data['message'] ?? 'Failed to fetch Form 26AS data.',
                'response' => $data,
            ], $statusCode);
        }

        $financialYear = $request->input('financial_year');
        $snapshot = $financialYear
            ? AisDataSnapshot::where('user_id', $user->id)->where('assessment_year', $financialYear)->first()
            : AisDataSnapshot::where('user_id', $user->id)->latest('fetched_at')->first();

        $targetYear = $snapshot?->assessment_year ?? $financialYear ?? '2025-26';
        $rawResponse = $snapshot?->raw_response ?? [];
        $rawResponse['finhub_26as'] = $data;

        $snapshot = AisDataSnapshot::updateOrCreate(
            ['user_id' => $user->id, 'assessment_year' => $targetYear],
            [
                'salary_data' => $snapshot?->salary_data ?? [],
                'tds_data' => $snapshot?->tds_data ?? [],
                'interest_income_data' => $snapshot?->interest_income_data ?? [],
                'other_income_data' => $snapshot?->other_income_data ?? [],
                'sft_data' => $snapshot?->sft_data ?? [],
                'raw_response' => $rawResponse,
                'fetched_at' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'response' => $data,
            'snapshot' => $snapshot,
        ]);
    }

    /**
     * Finhub Step 2C: Fetch filed ITRs & status timeline using `clientId`.
     */
    public function downloadItr(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'client_id' => ['required', 'string'],
            'financial_year' => ['nullable', 'regex:/^[0-9]{4}-[0-9]{2}$/'],
        ]);
        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        $clientId = $request->input('client_id');

        $provider = new RealAISProvider();
        $result = $provider->downloadItr($clientId);
        $data = $result['data'];

        if (! $result['ok']) {
            $statusCode = $result['http_status'] >= 400 ? $result['http_status'] : 422;

            return response()->json([
                'success' => false,
                'message' => $data['error'] ?? $data['message'] ?? 'Failed to fetch filed ITRs.',
                'response' => $data,
            ], $statusCode);
        }

        $financialYear = $request->input('financial_year');
        $snapshot = $financialYear
            ? AisDataSnapshot::where('user_id', $user->id)->where('assessment_year', $financialYear)->first()
            : AisDataSnapshot::where('user_id', $user->id)->latest('fetched_at')->first();

        $targetYear = $snapshot?->assessment_year ?? $financialYear ?? '2025-26';
        $rawResponse = $snapshot?->raw_response ?? [];
        $rawResponse['finhub_itr'] = $data;

        $snapshot = AisDataSnapshot::updateOrCreate(
            ['user_id' => $user->id, 'assessment_year' => $targetYear],
            [
                'salary_data' => $snapshot?->salary_data ?? [],
                'tds_data' => $snapshot?->tds_data ?? [],
                'interest_income_data' => $snapshot?->interest_income_data ?? [],
                'other_income_data' => $snapshot?->other_income_data ?? [],
                'sft_data' => $snapshot?->sft_data ?? [],
                'raw_response' => $rawResponse,
                'fetched_at' => now(),
            ]
        );

        return response()->json([
            'success' => true,
            'response' => $data,
            'snapshot' => $snapshot,
        ]);
    }

    private function authorizeOwnership(Request $request, AisConnection $connection): void
    {
        abort_unless($connection->user_id === $request->user()->id, 403, 'Not your connection.');
    }
}
