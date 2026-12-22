<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Document;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class DocumentController extends Controller
{
    /**
     * Get all documents in the customer's permanent vault.
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $ay = $request->query('assessment_year');
        $type = $request->query('type');
        $source = $request->query('source');

        $query = Document::where('user_id', $user->id);

        if ($ay) {
            $query->where('assessment_year', $ay);
        }

        if ($type && $type !== 'all') {
            $query->where('type', $type);
        }

        if ($source && $source !== 'all') {
            $query->where('source', $source);
        }

        $documents = $query->latest()->get();

        // Categorized groups for quick tabs
        $categories = [
            'all' => $documents,
            'itr_return' => $documents->where('type', 'itr_return')->values(),
            'form16' => $documents->where('type', 'form16')->values(),
            'form26as' => $documents->where('type', 'form26as')->values(),
            'ais_tis' => $documents->where('type', 'ais_tis')->values(),
            'salary_slip' => $documents->where('type', 'salary_slip')->values(),
            'investment_proof' => $documents->where('type', 'investment_proof')->values(),
            'capital_gains' => $documents->where('type', 'capital_gains')->values(),
            'other' => $documents->whereNotIn('type', ['itr_return', 'form16', 'form26as', 'ais_tis', 'salary_slip', 'investment_proof', 'capital_gains'])->values(),
        ];

        return response()->json([
            'status' => 'success',
            'total_count' => $documents->count(),
            'data' => $documents,
            'categories' => $categories,
            'latest_form16' => $documents->where('type', 'form16')->first(),
            'latest_26as' => $documents->where('type', 'form26as')->first(),
        ]);
    }

    /**
     * Upload and permanently store a document in the vault.
     * Can also accept pre-parsed JSON data from client parser.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'file' => 'nullable|file|max:10240',
            'document' => 'nullable|file|max:10240',
            'assessment_year' => 'nullable|string',
            'type' => 'nullable|string',
            'title' => 'nullable|string',
            'source' => 'nullable|string', // self_filing, hire_ca, vault_direct
            'parsed_data' => 'nullable', // stringified JSON or array
        ]);

        if ($validator->fails() || (!$request->hasFile('file') && !$request->hasFile('document'))) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->fails() ? $validator->errors()->first() : 'A valid document file is required.',
            ], 422);
        }

        $file = $request->file('file') ?? $request->file('document');
        $ay = $request->input('assessment_year', '2026-27');
        $type = $request->input('type', 'other');
        $source = $request->input('source', 'self_filing');

        // Extract client parsed JSON data if provided
        $parsedData = null;
        if ($request->has('parsed_data')) {
            $rawParsed = $request->input('parsed_data');
            $parsedData = is_array($rawParsed) ? $rawParsed : json_decode($rawParsed, true);
        }

        $realMime = $file->getMimeType();
        $originalFilename = $file->getClientOriginalName();
        $checksum = hash_file('sha256', $file->getRealPath());

        // Store file safely
        $storedPath = $file->store("documents/{$user->id}/{$ay}", 'local');

        $docTitle = $request->input('title');
        if (!$docTitle) {
            $docTitle = $originalFilename;
            if ($type === 'form16' && isset($parsedData['employerName'])) {
                $docTitle = "Form 16 - " . $parsedData['employerName'];
            }
        }

        $document = Document::create([
            'user_id' => $user->id,
            'assessment_year' => $ay,
            'type' => $type,
            'title' => $docTitle,
            'source' => $source,
            'original_filename' => $originalFilename,
            'stored_path' => $storedPath,
            'mime_type' => $realMime,
            'size_bytes' => $file->getSize(),
            'checksum_sha256' => $checksum,
            'status' => $parsedData ? 'parsed' : 'uploaded',
            'parsed_data' => $parsedData,
            'tags' => $request->input('tags', []),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Document successfully saved to your permanent Vault.',
            'data' => $document,
        ], 201);
    }

    /**
     * Use a stored document from the Vault in active filing.
     * Returns the document with its full parsed data ready for auto-filling.
     */
    public function useDocument(Request $request, $id)
    {
        $user = $request->user();
        $document = Document::where('user_id', $user->id)->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'message' => "Loaded {$document->title} from Document Vault",
            'data' => $document,
            'parsed_data' => $document->parsed_data ?? [],
        ]);
    }

    /**
     * CA Specialist / Admin: View customer's complete Document Vault for case review.
     */
    public function clientVault(Request $request, $clientId)
    {
        $caUser = $request->user();
        if ($caUser->role !== 'admin' && $caUser->role !== 'employee') {
            return response()->json(['status' => 'error', 'message' => 'Unauthorized.'], 403);
        }

        $client = User::findOrFail($clientId);
        $documents = Document::where('user_id', $client->id)->latest()->get();

        return response()->json([
            'status' => 'success',
            'client' => [
                'id' => $client->id,
                'name' => $client->name,
                'email' => $client->email,
                'pan' => $client->pan,
            ],
            'total_count' => $documents->count(),
            'data' => $documents,
        ]);
    }

    /**
     * CA Admin / Employee: Get all documents across the platform grouped customer-wise,
     * categorized into Self-Filing and Hire-Agent tabs.
     */
    public function adminAllVault(Request $request)
    {
        $caUser = $request->user();
        if ($caUser->role !== 'admin' && $caUser->role !== 'employee') {
            return response()->json(['status' => 'error', 'message' => 'Unauthorized.'], 403);
        }

        // Fetch all permanent vault documents with user & taxProfile
        $documents = Document::with(['user.taxProfile'])
            ->latest()
            ->get();

        // Fetch AgentRequests to correlate CA-assisted cases
        $agentRequests = \App\Models\AgentRequest::with(['user.taxProfile'])
            ->latest()
            ->get();

        $hireAgentUserIds = $agentRequests->pluck('user_id')->filter()->unique()->toArray();

        $selfFilingUsers = [];
        $hireAgentUsers = [];

        foreach ($documents as $doc) {
            $user = $doc->user;
            if (!$user) {
                continue;
            }

            $docItem = [
                'id' => $doc->id,
                'title' => $doc->title,
                'original_filename' => $doc->original_filename,
                'type' => $doc->type,
                'category_label' => $doc->category_label,
                'assessment_year' => $doc->assessment_year,
                'formatted_size' => $doc->formatted_size,
                'size_bytes' => $doc->size_bytes,
                'source' => $doc->source,
                'status' => $doc->status,
                'parsed_data' => $doc->parsed_data,
                'tags' => $doc->tags ?? [],
                'download_url' => $doc->download_url,
                'created_at' => $doc->created_at?->format('d M Y, h:i A'),
                'created_timestamp' => $doc->created_at?->timestamp ?? 0,
            ];

            // If source is hire_ca or the user filed an AgentRequest and doc is not strictly self_filing
            $isHireCa = ($doc->source === 'hire_ca') || (in_array($user->id, $hireAgentUserIds) && $doc->source !== 'self_filing');
            $isSelf = ($doc->source === 'self_filing') || ($doc->source === 'vault_direct') || (!in_array($user->id, $hireAgentUserIds));

            if ($isHireCa) {
                if (!isset($hireAgentUsers[$user->id])) {
                    $hireAgentUsers[$user->id] = [
                        'user_id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'phone' => $user->phone ?? 'N/A',
                        'pan' => $user->pan ?? 'N/A',
                        'source_type' => 'hire_agent',
                        'assessment_years' => [],
                        'documents' => [],
                        'latest_upload' => $doc->created_at?->format('d M Y, h:i A'),
                    ];
                }
                $hireAgentUsers[$user->id]['documents'][] = $docItem;
                if (!in_array($doc->assessment_year, $hireAgentUsers[$user->id]['assessment_years'])) {
                    $hireAgentUsers[$user->id]['assessment_years'][] = $doc->assessment_year;
                }
            }

            if ($isSelf) {
                if (!isset($selfFilingUsers[$user->id])) {
                    $selfFilingUsers[$user->id] = [
                        'user_id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'phone' => $user->phone ?? 'N/A',
                        'pan' => $user->pan ?? 'N/A',
                        'source_type' => 'self_filing',
                        'assessment_years' => [],
                        'documents' => [],
                        'latest_upload' => $doc->created_at?->format('d M Y, h:i A'),
                    ];
                }
                $selfFilingUsers[$user->id]['documents'][] = $docItem;
                if (!in_array($doc->assessment_year, $selfFilingUsers[$user->id]['assessment_years'])) {
                    $selfFilingUsers[$user->id]['assessment_years'][] = $doc->assessment_year;
                }
            }
        }

        // Add any additional uploaded customer documents from AgentRequests if not yet in Document table
        foreach ($agentRequests as $ar) {
            $user = $ar->user;
            if (!$user) {
                continue;
            }

            $arDocs = $ar->details['customer_documents'] ?? [];
            if (!empty($arDocs) || !empty($ar->uploaded_file_path)) {
                if (!isset($hireAgentUsers[$user->id])) {
                    $hireAgentUsers[$user->id] = [
                        'user_id' => $user->id,
                        'name' => $user->name,
                        'email' => $user->email,
                        'phone' => $user->phone ?? $ar->details['contact_phone'] ?? 'N/A',
                        'pan' => $user->pan ?? $ar->details['pan'] ?? 'N/A',
                        'source_type' => 'hire_agent',
                        'assessment_years' => [$ar->assessment_year ?? '2026-27'],
                        'documents' => [],
                        'latest_upload' => $ar->created_at?->format('d M Y, h:i A'),
                    ];
                }

                if (is_array($arDocs)) {
                    foreach ($arDocs as $idx => $cDoc) {
                        $docName = $cDoc['original_name'] ?? ('Document_' . ($idx + 1));
                        $exists = collect($hireAgentUsers[$user->id]['documents'])->contains('original_filename', $docName);
                        if (!$exists) {
                            $hireAgentUsers[$user->id]['documents'][] = [
                                'id' => 'ar_' . $ar->id . '_' . $idx,
                                'title' => $docName,
                                'original_filename' => $docName,
                                'type' => 'other',
                                'category_label' => 'Agent Assisted Upload',
                                'assessment_year' => $ar->assessment_year ?? '2026-27',
                                'formatted_size' => isset($cDoc['size']) ? number_format($cDoc['size'] / 1024, 1) . ' KB' : 'N/A',
                                'size_bytes' => $cDoc['size'] ?? 0,
                                'source' => 'hire_ca',
                                'status' => 'uploaded',
                                'parsed_data' => null,
                                'tags' => ['Agent Case #' . $ar->id],
                                'download_url' => $cDoc['url'] ?? null,
                                'created_at' => isset($cDoc['uploaded_at']) ? date('d M Y, h:i A', strtotime($cDoc['uploaded_at'])) : $ar->created_at?->format('d M Y, h:i A'),
                                'created_timestamp' => isset($cDoc['uploaded_at']) ? strtotime($cDoc['uploaded_at']) : ($ar->created_at?->timestamp ?? 0),
                            ];
                        }
                    }
                }
            }
        }

        foreach ($selfFilingUsers as &$u) {
            $u['total_documents'] = count($u['documents']);
        }
        foreach ($hireAgentUsers as &$u) {
            $u['total_documents'] = count($u['documents']);
        }

        $selfFilingList = array_values($selfFilingUsers);
        $hireAgentList = array_values($hireAgentUsers);

        return response()->json([
            'status' => 'success',
            'stats' => [
                'total_documents' => $documents->count(),
                'self_filing_customers_count' => count($selfFilingList),
                'hire_agent_customers_count' => count($hireAgentList),
                'total_self_docs' => array_sum(array_column($selfFilingList, 'total_documents')),
                'total_hire_docs' => array_sum(array_column($hireAgentList, 'total_documents')),
            ],
            'self_filing_customers' => $selfFilingList,
            'hire_agent_customers' => $hireAgentList,
        ]);
    }

    /**
     * Delete document from vault.
     */
    public function destroy(Request $request, Document $document)
    {
        abort_unless($document->user_id === $request->user()->id, 403);

        if (Storage::disk('local')->exists($document->stored_path)) {
            Storage::disk('local')->delete($document->stored_path);
        }
        $document->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Document removed from Vault.',
        ]);
    }

    /**
     * Download document file with ownership/CA authorization check.
     */
    public function download(Request $request, Document $document)
    {
        $user = $request->user();

        // Allow owner or CA staff/admin to download
        $isOwner = $document->user_id === $user->id;
        $isCaStaff = in_array($user->role, ['admin', 'employee']);

        abort_unless($isOwner || $isCaStaff, 403);

        if (!Storage::disk('local')->exists($document->stored_path)) {
            abort(404, 'File not found on server.');
        }

        return Storage::disk('local')->download($document->stored_path, $document->original_filename);
    }
}
