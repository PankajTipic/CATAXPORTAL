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
