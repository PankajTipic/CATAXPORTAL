<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserGuideline;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class GuidelineController extends Controller
{
    /**
     * Get default initial guidelines data
     */
    public static function getDefaultData(): array
    {
        return [
            'title' => 'TIQTAX – User Guidance & Tax Filing Guide',
            'subtitle' => 'A practical guide to help taxpayers understand the filing process, prepare documents and review their return with confidence.',
            'sections' => [
                [
                    'id' => 1,
                    'title' => 'How Does TIQTAX Work?',
                    'content' => 'TIQTAX follows a structured process: create/login to your account, complete your profile, provide tax information, review reported information, review income and deductions, review the computation, confirm the return, and complete filing and acknowledgement. Do not wait until the last day; some information may require verification or clarification.',
                    'category' => 'General Process',
                    'icon' => 'Compass',
                ],
                [
                    'id' => 2,
                    'title' => 'What Should You Keep Ready Before Filing?',
                    'content' => 'Depending on your income and activities, you may need PAN, Aadhaar, bank details, Form 16/16A where applicable, AIS, TIS, Form 26AS, salary or income details, interest and dividend details, capital-gains statements, business/professional records, investment and deduction documents, home-loan details, donation/health-insurance documents, previous ITR acknowledgement and foreign income/assets information where applicable. Not every taxpayer needs every document.',
                    'category' => 'Documents Checklist',
                    'icon' => 'FileCheck',
                ],
                [
                    'id' => 3,
                    'title' => 'AIS, TIS and Form 26AS – What Is the Difference?',
                    'content' => 'AIS provides a broader view of financial information reported by various entities. TIS provides a summarised view of certain AIS information. Form 26AS primarily provides important tax-credit information such as TDS/TCS and other applicable entries. Review and reconcile these records with your own financial records.',
                    'category' => 'Govt Tax Data',
                    'icon' => 'Layers',
                ],
                [
                    'id' => 4,
                    'title' => 'Form 16 – More Than Just a Salary Certificate',
                    'content' => 'For salaried taxpayers, Form 16 is an important source of salary and TDS information. Compare it with salary records and other tax information. If you find a difference, understand and address it before filing.',
                    'category' => 'Salary Income',
                    'icon' => 'FileText',
                ],
                [
                    'id' => 5,
                    'title' => 'What If Your Income Is Not Showing in AIS?',
                    'content' => 'AIS is important, but it is not a substitute for your own records. Bank interest, dividend, freelance/professional income, rental income, capital gains and other taxable income may still need to be considered. Report actual taxable income based on your records and applicable provisions.',
                    'category' => 'Income Sources',
                    'icon' => 'AlertCircle',
                ],
                [
                    'id' => 6,
                    'title' => 'Why Are Bank Details Important?',
                    'content' => 'Correct bank details are important, especially for refunds. Verify the account number, IFSC, account ownership where required, applicable pre-validation status and that the account is active. Incorrect or inactive details can create refund complications.',
                    'category' => 'Bank & Refund',
                    'icon' => 'Landmark',
                ],
                [
                    'id' => 7,
                    'title' => 'Old Tax Regime vs New Tax Regime',
                    'content' => 'Applicable regimes can differ in tax rates, deductions, exemptions, rebates and overall tax liability. Do not select a regime only because it appears to provide a higher refund. Review your complete income, eligible deductions/exemptions and applicable provisions.',
                    'category' => 'Tax Calculation',
                    'icon' => 'Scale',
                ],
                [
                    'id' => 8,
                    'title' => 'Common Deductions Taxpayers May Miss',
                    'content' => 'Depending on eligibility, deductions may include Section 80C, Section 80D, home-loan related provisions, education-loan interest, eligible donations and other applicable deductions. Claim a deduction only when applicable conditions are satisfied and supporting information is available.',
                    'category' => 'Deductions & Exemptions',
                    'icon' => 'Percent',
                ],
                [
                    'id' => 9,
                    'title' => 'Do Not Ignore Capital Gains',
                    'content' => 'Review transactions involving shares, mutual funds, securities, property and other capital assets. Even if transactions are reported by a broker or other entity, compare them with your own records. Keep relevant capital-gain statements.',
                    'category' => 'Capital Gains',
                    'icon' => 'TrendingUp',
                ],
                [
                    'id' => 10,
                    'title' => 'Foreign Income and Assets',
                    'content' => 'Foreign bank accounts, foreign shares/securities, ESOPs/RSUs, foreign income and other foreign financial assets may have disclosure implications depending on residential status and applicable provisions. Do not skip foreign information simply because no tax was deducted in India.',
                    'category' => 'Compliance',
                    'icon' => 'Globe',
                ],
                [
                    'id' => 11,
                    'title' => 'TDS Is Not the Same as Final Tax',
                    'content' => 'TDS is tax deducted/collected during the year; it does not necessarily settle the final tax liability. Final liability depends on taxable income, rates, deductions, rebates, TDS/TCS and other applicable taxes. Reconcile TDS with the final computation.',
                    'category' => 'TDS Reconciliation',
                    'icon' => 'Receipt',
                ],
                [
                    'id' => 12,
                    'title' => 'Understanding Refund vs Tax Payable',
                    'content' => 'A refund generally arises when taxes already paid or deducted exceed the final tax liability, subject to processing. Tax payable may arise when taxes already paid are lower than the final liability. Review Total Income → Deductions → Tax → Cess → TDS/Tax Credits → Refund/Payable.',
                    'category' => 'Tax Calculation',
                    'icon' => 'Calculator',
                ],
                [
                    'id' => 13,
                    'title' => 'Uploading Documents on TIQTAX',
                    'content' => 'Upload clear and readable copies, complete documents where required, the correct taxpayer\'s documents and the relevant financial year. Avoid duplicates and use the appropriate category. Clear documents can reduce unnecessary clarification and processing delays.',
                    'category' => 'Document Vault',
                    'icon' => 'UploadCloud',
                ],
                [
                    'id' => 14,
                    'title' => 'Protect Your Personal & Financial Information',
                    'content' => 'Never share OTPs unnecessarily, UPI PINs, card PINs or CVVs. Do not share your account password unnecessarily. Be cautious of suspicious calls, emails or messages claiming to be from tax authorities. TIQTAX will not require UPI PIN, card PIN or similar confidential payment credentials for tax filing.',
                    'category' => 'Security & Safety',
                    'icon' => 'ShieldAlert',
                ],
                [
                    'id' => 15,
                    'title' => 'How to Use the TIQTAX AI Assistant',
                    'content' => 'Use the AI Assistant to understand basic tax concepts, identify commonly required documents, understand regime differences and receive step-by-step guidance. AI guidance is not a substitute for professional review in complex or unusual matters such as foreign income/assets, restructuring, significant capital gains or notices.',
                    'category' => 'AI Assistant',
                    'icon' => 'Bot',
                ],
                [
                    'id' => 16,
                    'title' => 'Reported Data vs Your Actual Information',
                    'content' => 'AIS, TIS, Form 26AS, Form 16 and other third-party data are reported information. Compare them with actual records. For example, if AIS shows ₹20,000 interest but your records show ₹25,000 taxable interest, do not blindly copy AIS. Understand the difference and use the appropriate amount based on actual records and applicable rules. Golden rule: report actual and applicable information; do not blindly copy or ignore third-party data.',
                    'category' => 'Compliance',
                    'icon' => 'CheckCheck',
                ],
                [
                    'id' => 17,
                    'title' => 'Final Review Before Filing',
                    'content' => 'Verify personal information, all income sources, TDS/TCS and other tax credits, eligible deductions, bank details, foreign information where applicable, relevant schedules, and the final computation showing total income, tax, cess, TDS and refund/payable. Review the computation before confirming filing.',
                    'category' => 'Filing Review',
                    'icon' => 'ClipboardCheck',
                ],
                [
                    'id' => 18,
                    'title' => 'What Happens After Filing?',
                    'content' => 'Depending on the applicable process, complete e-verification, keep the acknowledgement safely, monitor filing/processing status, check communications or intimations and monitor refund status where applicable. Retain the filed ITR, acknowledgement, computation, important supporting documents, challans and relevant communications.',
                    'category' => 'Post-Filing Steps',
                    'icon' => 'Send',
                ],
                [
                    'id' => 19,
                    'title' => 'What If You Receive a Tax Notice?',
                    'content' => 'Do not ignore a notice. Check the notice type, assessment year, issue date, response deadline, reason and required action. A notice does not automatically mean an error; it may relate to mismatch, tax credits, processing, verification or other statutory requirements. Respond within the specified timeline.',
                    'category' => 'ITD Notices',
                    'icon' => 'Bell',
                ],
                [
                    'id' => 20,
                    'title' => 'Filing Does Not Mean Guaranteed Refund or Immediate Processing',
                    'content' => 'TIQTAX assists with tax information, document collection, return preparation and applicable filing processes. Computation depends on information provided and applicable law. Return processing and refunds are subject to government processing and timelines may vary. TIQTAX cannot guarantee a particular refund amount, processing time or government outcome.',
                    'category' => 'Disclaimer',
                    'icon' => 'HelpCircle',
                ],
            ],
            'checklist' => [
                'PAN and personal details verified',
                'Bank account details checked',
                'Form 16 reviewed, if applicable',
                'AIS/TIS/26AS reviewed',
                'All income sources considered',
                'Capital gains checked, if applicable',
                'Foreign income/assets checked, if applicable',
                'Eligible deductions reviewed',
                'TDS/TCS reconciled',
                'Tax regime reviewed',
                'Tax payable/refund checked',
                'Uploaded documents are clear and complete',
                'Final computation reviewed',
                'Return information confirmed',
            ],
            'reminder' => 'Your tax return is based on the information you provide and applicable tax laws. Take a few extra minutes to review your information before submission. A careful review can help avoid unnecessary corrections, mismatches and follow-up requirements later. For assistance, use the TIQTAX support options available from your dashboard.',
        ];
    }

    /**
     * Get or create the active guidelines record
     */
    protected function getActiveGuideline(): UserGuideline
    {
        $guideline = UserGuideline::where('is_active', true)->latest()->first();

        if (!$guideline) {
            $defaults = self::getDefaultData();
            $guideline = UserGuideline::create([
                'title' => $defaults['title'],
                'subtitle' => $defaults['subtitle'],
                'sections' => $defaults['sections'],
                'checklist' => $defaults['checklist'],
                'reminder' => $defaults['reminder'],
                'is_active' => true,
                'version' => '1.0',
            ]);
        }

        return $guideline;
    }

    /**
     * Public API: Get active guidelines for users (Self-Filing, Hire-Agent, Landing Page)
     */
    public function getPublicGuidelines(Request $request)
    {
        $guideline = $this->getActiveGuideline();

        return response()->json([
            'status' => 'success',
            'data' => [
                'id' => $guideline->id,
                'title' => $guideline->title,
                'subtitle' => $guideline->subtitle,
                'sections' => $guideline->sections ?? [],
                'checklist' => $guideline->checklist ?? [],
                'reminder' => $guideline->reminder,
                'pdf_url' => $guideline->pdf_url,
                'pdf_name' => $guideline->pdf_original_name,
                'version' => $guideline->version,
                'updated_at' => $guideline->updated_at ? $guideline->updated_at->toIso8601String() : null,
                'total_points' => is_array($guideline->sections) ? count($guideline->sections) : 0,
            ],
        ]);
    }

    /**
     * Admin: Get guidelines with complete settings
     */
    public function adminGetGuidelines(Request $request)
    {
        $guideline = $this->getActiveGuideline();

        return response()->json([
            'status' => 'success',
            'data' => $guideline->load('updatedBy:id,name,email'),
        ]);
    }

    /**
     * Admin: Update text, sections, checklist, reminder
     */
    public function adminUpdateGuidelines(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'admin' && $user->role !== 'employee') {
            return response()->json(['status' => 'error', 'message' => 'Unauthorized.'], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:500',
            'sections' => 'required|array',
            'checklist' => 'nullable|array',
            'reminder' => 'nullable|string',
            'version' => 'nullable|string|max:20',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'message' => $validator->errors()->first()], 422);
        }

        $guideline = $this->getActiveGuideline();
        $guideline->update([
            'title' => $request->input('title'),
            'subtitle' => $request->input('subtitle'),
            'sections' => $request->input('sections'),
            'checklist' => $request->input('checklist', []),
            'reminder' => $request->input('reminder'),
            'version' => $request->input('version', $guideline->version),
            'updated_by_user_id' => $user->id,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'User Guidelines content updated successfully!',
            'data' => $guideline->fresh()->load('updatedBy:id,name,email'),
        ]);
    }

    /**
     * Admin: Upload official PDF document
     */
    public function adminUploadPdf(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'admin' && $user->role !== 'employee') {
            return response()->json(['status' => 'error', 'message' => 'Unauthorized.'], 403);
        }

        $validator = Validator::make($request->all(), [
            'pdf_file' => 'required|file|mimes:pdf|max:25600', // max 25MB
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'message' => $validator->errors()->first()], 422);
        }

        $file = $request->file('pdf_file');
        $originalName = $file->getClientOriginalName();
        $path = $file->store('guidelines', 'public');
        $url = Storage::disk('public')->url($path);

        $guideline = $this->getActiveGuideline();
        $guideline->update([
            'pdf_path' => $path,
            'pdf_original_name' => $originalName,
            'pdf_url' => $url,
            'updated_by_user_id' => $user->id,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Guidelines PDF '{$originalName}' uploaded and linked successfully!",
            'data' => [
                'pdf_url' => $url,
                'pdf_name' => $originalName,
                'path' => $path,
            ],
        ]);
    }

    /**
     * Public/User: Download current guidelines PDF
     */
    public function downloadPdf(Request $request)
    {
        $guideline = $this->getActiveGuideline();

        if ($guideline->pdf_path && Storage::disk('public')->exists($guideline->pdf_path)) {
            $fullPath = Storage::disk('public')->path($guideline->pdf_path);
            return response()->download($fullPath, $guideline->pdf_original_name ?? 'TIQTAX_User_Guidelines.pdf');
        }

        return response()->json([
            'status' => 'error',
            'message' => 'Official Guidelines PDF not yet uploaded by Admin.',
        ], 404);
    }
}

