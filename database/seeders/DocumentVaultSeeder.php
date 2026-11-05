<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Document;
use Illuminate\Support\Facades\Storage;

class DocumentVaultSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();

        if ($users->isEmpty()) {
            return;
        }

        foreach ($users as $user) {
            // Check if user already has vault documents
            if (Document::where('user_id', $user->id)->count() >= 3) {
                continue;
            }

            // Create fake file contents in local storage for downloading
            $userDir = "documents/{$user->id}/2026-27";
            Storage::disk('local')->makeDirectory($userDir);

            $f16Path = "{$userDir}/Form16_TechCorp_Solutions_AY2026-27.pdf";
            Storage::disk('local')->put($f16Path, "%PDF-1.4 Mock Form 16 generated for user {$user->id}");

            $f26asPath = "{$userDir}/Form26AS_Tax_Credit_AY2026-27.pdf";
            Storage::disk('local')->put($f26asPath, "%PDF-1.4 Mock Form 26AS generated for user {$user->id}");

            $aisPath = "{$userDir}/AIS_Annual_Information_Statement_2026-27.pdf";
            Storage::disk('local')->put($aisPath, "%PDF-1.4 Mock AIS Statement generated for user {$user->id}");

            // 1. Form 16 Part A & B
            Document::create([
                'user_id' => $user->id,
                'assessment_year' => '2026-27',
                'type' => 'form16',
                'title' => 'Form 16 (Part A & B) - TechCorp Solutions Pvt Ltd',
                'source' => 'self_filing',
                'original_filename' => 'Form16_TechCorp_Solutions_AY2026-27.pdf',
                'stored_path' => $f16Path,
                'mime_type' => 'application/pdf',
                'size_bytes' => 1420800, // 1.35 MB
                'checksum_sha256' => hash('sha256', 'mock_form16_' . $user->id),
                'status' => 'parsed',
                'parsed_data' => [
                    'employerName' => 'TechCorp Solutions Pvt Ltd',
                    'employerTan' => 'BLRT12345C',
                    'employeePan' => $user->pan ?? 'COMPC2233M',
                    'assessmentYear' => '2026-27',
                    'grossSalary' => 1250000,
                    'totalTds' => 112400,
                    'standardDeduction' => 50000,
                    'sec80c' => 150000,
                    'sec80d' => 25000,
                    'hraExemption' => 84000,
                    'netTaxableOld' => 941000,
                    'verified' => true,
                ],
                'tags' => ['salary', 'form16', 'tds', '80C'],
            ]);

            // 2. Form 26AS
            Document::create([
                'user_id' => $user->id,
                'assessment_year' => '2026-27',
                'type' => 'form26as',
                'title' => 'Form 26AS Tax Credit Statement (AY 2026-27)',
                'source' => 'self_filing',
                'original_filename' => 'Form26AS_Tax_Credit_AY2026-27.pdf',
                'stored_path' => $f26asPath,
                'mime_type' => 'application/pdf',
                'size_bytes' => 894200, // 873 KB
                'checksum_sha256' => hash('sha256', 'mock_form26as_' . $user->id),
                'status' => 'parsed',
                'parsed_data' => [
                    'totalTdsSalary' => 112400,
                    'totalTdsOther' => 4270,
                    'totalTdsCredited' => 116670,
                    'verified' => true,
                ],
                'tags' => ['tax_credit', 'tds', '26AS'],
            ]);

            // 3. AIS / TIS Statement
            Document::create([
                'user_id' => $user->id,
                'assessment_year' => '2026-27',
                'type' => 'ais_tis',
                'title' => 'Annual Information Statement (AIS / TIS)',
                'source' => 'vault_direct',
                'original_filename' => 'AIS_Annual_Information_Statement_2026-27.pdf',
                'stored_path' => $aisPath,
                'mime_type' => 'application/pdf',
                'size_bytes' => 2140500, // 2.04 MB
                'checksum_sha256' => hash('sha256', 'mock_ais_' . $user->id),
                'status' => 'parsed',
                'parsed_data' => [
                    'salaryIncome' => 1250000,
                    'savingsInterest' => 18400,
                    'fdInterest' => 24300,
                    'dividendIncome' => 8400,
                    'stcgShares' => 40000,
                    'ltcgShares' => 65000,
                    'verified' => true,
                ],
                'tags' => ['ais', 'tis', 'itd_synced'],
            ]);
        }

        echo "Document Vault seeded with sample documents for testing.\n";
    }
}

