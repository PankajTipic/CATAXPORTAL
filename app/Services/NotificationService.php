<?php

namespace App\Services;

use App\Models\AppNotification;
use App\Models\User;
use App\Models\AgentRequest;
use App\Models\ItdNotice;
use App\Models\ItrFiling;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    /**
     * Send or find-or-create a notification for a user.
     * Prevents duplicate notifications for the same category/metadata within 7 days.
     */
    public function notify(User $user, array $data): AppNotification
    {
        $category = $data['category'] ?? 'general';
        $metaKey = isset($data['metadata']['key']) ? $data['metadata']['key'] : null;

        // Check if a similar active/unread notification exists to prevent duplicates
        $existing = AppNotification::where('user_id', $user->id)
            ->where('category', $category)
            ->where('is_dismissed', false)
            ->when($metaKey, function ($q) use ($metaKey) {
                return $q->where('metadata->key', $metaKey);
            })
            ->when(!$metaKey, function ($q) use ($data) {
                return $q->where('title', $data['title'] ?? '');
            })
            ->first();

        if ($existing) {
            // Update timestamp & properties if needed
            $existing->update([
                'track' => $data['track'] ?? $existing->track,
                'message' => $data['message'] ?? $existing->message,
                'priority' => $data['priority'] ?? $existing->priority,
                'due_date' => $data['due_date'] ?? $existing->due_date,
                'action_url' => $data['action_url'] ?? $existing->action_url,
                'action_label' => $data['action_label'] ?? $existing->action_label,
            ]);
            return $existing;
        }

        return AppNotification::create([
            'user_id' => $user->id,
            'type' => $data['type'] ?? 'general',
            'category' => $category,
            'track' => $data['track'] ?? 'both',
            'title' => $data['title'],
            'message' => $data['message'],
            'action_url' => $data['action_url'] ?? null,
            'action_label' => $data['action_label'] ?? null,
            'priority' => $data['priority'] ?? 'normal',
            'due_date' => $data['due_date'] ?? null,
            'is_read' => false,
            'is_dismissed' => false,
            'metadata' => $data['metadata'] ?? null,
        ]);
    }

    /**
     * Automatically scan the user's state, tax filings, CA requests, ITD notices,
     * and statutory tax calendar to generate real, valuable reminders & notifications.
     */
    public function generateSmartRemindersForUser(User $user): array
    {
        $generated = [];
        $today = Carbon::today();
        $currentYear = $today->year;

        // 1. STATUTORY TAX DEADLINE REMINDERS
        // A. ITR Filing Original Due Date (July 31st)
        $itrDueDate = Carbon::create($currentYear, 7, 31);
        $hasFiledCurrentYear = ItrFiling::where('user_id', $user->id)
            ->whereIn('status', ['filed', 'verified', 'completed'])
            ->exists();

        if (!$hasFiledCurrentYear) {
            // If before or around July 31
            if ($today->lt($itrDueDate)) {
                $days = $today->diffInDays($itrDueDate);
                $priority = $days <= 15 ? 'urgent' : ($days <= 45 ? 'high' : 'normal');

                $generated[] = $this->notify($user, [
                    'type' => 'deadline',
                    'category' => 'itr_deadline',
                    'track' => 'self',
                    'title' => "ITR Filing Deadline: July 31, {$currentYear}",
                    'message' => "File your Income Tax Return for AY {$currentYear}-" . substr($currentYear + 1, -2) . " before July 31st to avoid late fee penalties up to ₹5,000 under Section 234F and interest u/s 234A.",
                    'action_url' => '/dashboard',
                    'action_label' => 'File Return Now',
                    'priority' => $priority,
                    'due_date' => $itrDueDate->format('Y-m-d'),
                    'metadata' => [
                        'key' => "itr_original_deadline_{$currentYear}",
                        'section' => '139(1)',
                        'statutory_penalty' => '₹5,000 u/s 234F',
                    ],
                ]);
            } else {
                // Past July 31 -> Belated Return deadline is December 31
                $belatedDueDate = Carbon::create($currentYear, 12, 31);
                if ($today->lte($belatedDueDate)) {
                    $generated[] = $this->notify($user, [
                        'type' => 'deadline',
                        'category' => 'itr_belated_deadline',
                        'track' => 'self',
                        'title' => "Belated ITR Filing (Sec 139(4)) Due Dec 31",
                        'message' => "Original due date has passed. File your Belated Return before December 31st to prevent forfeiture of filing rights and avoid further monthly penal interest.",
                        'action_url' => '/dashboard',
                        'action_label' => 'File Belated ITR',
                        'priority' => 'urgent',
                        'due_date' => $belatedDueDate->format('Y-m-d'),
                        'metadata' => [
                            'key' => "itr_belated_deadline_{$currentYear}",
                            'section' => '139(4)',
                        ],
                    ]);
                }
            }
        }

        // B. ADVANCE TAX QUARTERLY DEADLINES
        // Deadlines: Q1=15 June (15%), Q2=15 Sept (45%), Q3=15 Dec (75%), Q4=15 March (100%)
        $advanceTaxDates = [
            ['month' => 6, 'day' => 15, 'inst' => '1st', 'pct' => '15%'],
            ['month' => 9, 'day' => 15, 'inst' => '2nd', 'pct' => '45%'],
            ['month' => 12, 'day' => 15, 'inst' => '3rd', 'pct' => '75%'],
            ['month' => 3, 'day' => 15, 'inst' => '4th (Final)', 'pct' => '100%'],
        ];

        foreach ($advanceTaxDates as $adv) {
            $advYear = ($adv['month'] === 3 && $today->month > 3) ? $currentYear + 1 : $currentYear;
            $advTarget = Carbon::create($advYear, $adv['month'], $adv['day']);
            $diffDays = $today->diffInDays($advTarget, false);

            // Trigger reminder if within 30 days before the advance tax instalment
            if ($diffDays >= 0 && $diffDays <= 30) {
                $generated[] = $this->notify($user, [
                    'type' => 'deadline',
                    'category' => 'advance_tax',
                    'track' => 'self',
                    'title' => "Advance Tax: {$adv['inst']} Instalment Due by " . $advTarget->format('d M'),
                    'message' => "If your net tax liability exceeds ₹10,000 for the year, deposit {$adv['pct']} of advance tax to avoid penal interest under Section 234B & 234C.",
                    'action_url' => '/dashboard',
                    'action_label' => 'Check Tax & Pay',
                    'priority' => $diffDays <= 7 ? 'urgent' : 'high',
                    'due_date' => $advTarget->format('Y-m-d'),
                    'metadata' => [
                        'key' => "advance_tax_{$advYear}_{$adv['month']}",
                        'quarter' => $adv['inst'],
                        'sections' => '234B & 234C',
                    ],
                ]);
                break; // Only show next upcoming instalment
            }
        }

        // C. FINANCIAL YEAR CLOSING & 80C/80D TAX SAVINGS (Jan - March)
        if ($today->month >= 1 && $today->month <= 3) {
            $march31 = Carbon::create($currentYear, 3, 31);
            $generated[] = $this->notify($user, [
                'type' => 'compliance',
                'category' => 'tax_saving',
                'track' => 'self',
                'title' => "FY Ends March 31: Maximize Tax Deductions",
                'message' => "Ensure all tax-saving investments (PPF, ELSS, NPS u/s 80C and Health Insurance u/s 80D) are completed before March 31st to claim deductions in your return.",
                'action_url' => '/dashboard',
                'action_label' => 'Review Deductions',
                'priority' => 'high',
                'due_date' => $march31->format('Y-m-d'),
                'metadata' => [
                    'key' => "tax_saving_closing_{$currentYear}",
                ],
            ]);
        }

        // 2. CA ASSISTED FILING ACTIONS REQUIRED
        $activeRequests = AgentRequest::where('user_id', $user->id)
            ->with(['assignedEmployee', 'missingDocRequests'])
            ->get();

        foreach ($activeRequests as $req) {
            // A. Missing documents requested by CA
            $pendingDocs = $req->missingDocRequests->where('status', 'pending');
            if ($pendingDocs->count() > 0) {
                $docNames = $pendingDocs->pluck('document_name')->join(', ');
                $generated[] = $this->notify($user, [
                    'type' => 'action_required',
                    'category' => 'missing_doc',
                    'track' => 'hire_ca',
                    'title' => "Action Required: Upload Documents for Tax Agent",
                    'message' => "Your assigned Tax Agent has requested {$pendingDocs->count()} pending document(s): {$docNames}. Please upload them to avoid delays in filing.",
                    'action_url' => '/agent/hire',
                    'action_label' => 'Upload Documents',
                    'priority' => 'urgent',
                    'due_date' => $today->copy()->addDays(3)->format('Y-m-d'),
                    'metadata' => [
                        'key' => "missing_docs_req_{$req->id}",
                        'request_id' => $req->id,
                        'pending_count' => $pendingDocs->count(),
                    ],
                ]);
            }

            // B. CA has prepared return, waiting for Client Review & Consent
            if (in_array($req->pipeline_status, ['review', 'prepared', 'pending_approval']) && !$req->customer_approved) {
                $caName = $req->assignedEmployee?->name ?? 'Your Assigned Tax Agent';
                $generated[] = $this->notify($user, [
                    'type' => 'action_required',
                    'category' => 'review_approval',
                    'track' => 'hire_ca',
                    'title' => "Review & Approve Your ITR Computation",
                    'message' => "{$caName} has prepared your ITR computation. Please review the summary, verify deductions, and provide approval to e-file.",
                    'action_url' => '/agent/hire',
                    'action_label' => 'Review & Sign Off',
                    'priority' => 'urgent',
                    'due_date' => $today->copy()->addDays(2)->format('Y-m-d'),
                    'metadata' => [
                        'key' => "review_approval_req_{$req->id}",
                        'request_id' => $req->id,
                    ],
                ]);
            }

            // C. Return filed, waiting for mandatory E-Verification
            if (in_array($req->pipeline_status, ['filed', 'submitted']) && empty($req->details['e_verified'])) {
                $filedAt = $req->submitted_at ? Carbon::parse($req->submitted_at) : $today;
                $verifyDeadline = $filedAt->copy()->addDays(30);

                $generated[] = $this->notify($user, [
                    'type' => 'compliance',
                    'category' => 'e_verify',
                    'track' => 'hire_ca',
                    'title' => "Crucial: E-Verify Your Filed Return (30 Days)",
                    'message' => "Your ITR was submitted with Ack No #{$req->acknowledgement_number}. By law, you must e-verify via Aadhaar OTP or NetBanking within 30 days, or it becomes invalid.",
                    'action_url' => '/agent/hire',
                    'action_label' => 'E-Verify Return',
                    'priority' => 'urgent',
                    'due_date' => $verifyDeadline->format('Y-m-d'),
                    'metadata' => [
                        'key' => "e_verify_req_{$req->id}",
                        'request_id' => $req->id,
                        'acknowledgement' => $req->acknowledgement_number,
                    ],
                ]);
            }
        }

        // 3. GOVERNMENT ITD NOTICES & E-PROCEEDINGS
        $pan = $user->pan ?? $user->taxProfile?->pan;
        $notices = ItdNotice::where(function ($q) use ($user, $pan) {
            $q->where('user_id', $user->id);
            if ($pan) {
                $q->orWhere('pan', $pan);
            }
        })
        ->whereNotIn('status', ['closed', 'response_submitted'])
        ->get();

        foreach ($notices as $notice) {
            $noticeDueDate = Carbon::parse($notice->due_date);
            $daysLeft = $today->diffInDays($noticeDueDate, false);

            $generated[] = $this->notify($user, [
                'type' => 'notice',
                'category' => 'itd_notice',
                'track' => 'both',
                'title' => "Income Tax Notice: Section {$notice->section}",
                'message' => "Notice DIN: {$notice->notice_din}. CPC Bangalore has requested a response. Due Date: " . $noticeDueDate->format('d M Y') . " (" . ($daysLeft >= 0 ? "{$daysLeft} days left" : "OVERDUE") . ").",
                'action_url' => '/notices',
                'action_label' => 'View Notice & Reply',
                'priority' => ($daysLeft <= 7) ? 'urgent' : 'high',
                'due_date' => $noticeDueDate->format('Y-m-d'),
                'metadata' => [
                    'key' => "itd_notice_{$notice->id}",
                    'notice_id' => $notice->id,
                    'din' => $notice->notice_din,
                    'section' => $notice->section,
                    'demand_amount' => $notice->demand_amount,
                ],
            ]);
        }

        return $generated;
    }
}

