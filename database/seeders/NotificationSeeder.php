<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\AppNotification;
use Carbon\Carbon;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::all();

        if ($users->isEmpty()) {
            echo "No users found in database.\n";
            return;
        }

        $today = Carbon::today();

        foreach ($users as $user) {
            // Remove existing trial notifications for a clean slate
            AppNotification::where('user_id', $user->id)->delete();

            // 1. Urgent Document Upload Action (Hire CA Track)
            AppNotification::create([
                'user_id' => $user->id,
                'type' => 'action_required',
                'category' => 'missing_doc',
                'track' => 'hire_ca',
                'title' => 'Action Required: Upload Form 16 Part B',
                'message' => 'Your assigned Tax Agent Rahul Sharma noted that only Part A was uploaded. Part B (Salary Breakup) is required to claim eligible exemptions and deductions.',
                'action_url' => '/documents',
                'action_label' => 'Upload Part B Now',
                'priority' => 'urgent',
                'is_read' => false,
                'due_date' => $today->copy()->addDays(2)->format('Y-m-d'),
                'metadata' => [
                    'key' => 'trial_missing_doc',
                    'requested_by' => 'Tax Agent Rahul Sharma',
                    'doc_name' => 'Form 16 Part B',
                ],
            ]);

            // 2. Urgent Statutory Filing Deadline (Self Filing Track)
            AppNotification::create([
                'user_id' => $user->id,
                'type' => 'deadline',
                'category' => 'itr_deadline',
                'track' => 'self',
                'title' => 'Belated ITR Filing (Sec 139(4)) Due Dec 31',
                'message' => 'Original due date (July 31) has lapsed. File your Belated Return for AY 2026-27 before Dec 31st to avoid additional penal interest under Section 234A.',
                'action_url' => '/dashboard',
                'action_label' => 'File Belated ITR',
                'priority' => 'urgent',
                'is_read' => false,
                'due_date' => Carbon::create($today->year, 12, 31)->format('Y-m-d'),
                'metadata' => [
                    'key' => 'trial_belated_deadline',
                    'section' => '139(4)',
                    'penalty' => 'Up to ₹5,000 u/s 234F',
                ],
            ]);

            // 3. CPC Income Tax Notice Alert (Both Tracks - Affects Taxpayer)
            AppNotification::create([
                'user_id' => $user->id,
                'type' => 'notice',
                'category' => 'itd_notice',
                'track' => 'both',
                'title' => 'Income Tax Notice u/s 143(1) - CPC Bengaluru',
                'message' => 'Notice DIN: ITBA/AST/S/143(1)/2026-27/2948175029. CPC has flagged a TDS variance of ₹14,250. Response required within 30 days to prevent ex-parte demand.',
                'action_url' => '/notices',
                'action_label' => 'View Notice Details',
                'priority' => 'urgent',
                'is_read' => false,
                'due_date' => $today->copy()->addDays(14)->format('Y-m-d'),
                'metadata' => [
                    'key' => 'trial_itd_notice',
                    'din' => 'ITBA/AST/S/143(1)/2026-27/2948175029',
                    'demand_amount' => 14250,
                    'section' => '143(1)',
                ],
            ]);

            // 4. Advance Tax Instalment Reminder (Self Filing Track)
            AppNotification::create([
                'user_id' => $user->id,
                'type' => 'deadline',
                'category' => 'advance_tax',
                'track' => 'self',
                'title' => 'Advance Tax: 3rd Instalment (75%) Due Dec 15',
                'message' => 'If your estimated net tax liability exceeds ₹10,000, deposit 75% of advance tax before December 15th to avoid 1% monthly interest u/s 234B & 234C.',
                'action_url' => '/dashboard',
                'action_label' => 'Check & Pay Advance Tax',
                'priority' => 'high',
                'is_read' => false,
                'due_date' => Carbon::create($today->year, 12, 15)->format('Y-m-d'),
                'metadata' => [
                    'key' => 'trial_advance_tax_q3',
                    'quarter' => '3rd Instalment',
                    'percentage' => '75%',
                ],
            ]);

            // 5. CA Draft Computation Ready for Client Approval (Hire CA Track)
            AppNotification::create([
                'user_id' => $user->id,
                'type' => 'action_required',
                'category' => 'review_approval',
                'track' => 'hire_ca',
                'title' => 'ITR Computation Ready for Your Sign-Off',
                'message' => 'Tax Agent Rahul Sharma has finalized your return computation showing a Net Refund of ₹18,420 under the New Tax Regime. Please review and approve.',
                'action_url' => '/agent/hire',
                'action_label' => 'Review & Sign Off',
                'priority' => 'high',
                'is_read' => false,
                'due_date' => $today->copy()->addDays(3)->format('Y-m-d'),
                'metadata' => [
                    'key' => 'trial_review_approval',
                    'refund_amount' => 18420,
                    'regime' => 'New Regime',
                ],
            ]);

            // 6. Mandatory 30-Day E-Verification Compliance (Self Filing Track)
            AppNotification::create([
                'user_id' => $user->id,
                'type' => 'compliance',
                'category' => 'e_verify',
                'track' => 'self',
                'title' => 'Reminder: E-Verify Your Self-Filed Return',
                'message' => 'Income Tax Department mandates e-verification via Aadhaar OTP within 30 days of submission. Unverified returns are deemed invalid by law.',
                'action_url' => '/dashboard',
                'action_label' => 'E-Verify with OTP',
                'priority' => 'normal',
                'is_read' => true,
                'due_date' => $today->copy()->addDays(20)->format('Y-m-d'),
                'metadata' => [
                    'key' => 'trial_e_verify',
                    'method' => 'Aadhaar OTP',
                ],
            ]);
        }

        echo "Successfully seeded " . (count($users) * 6) . " trial notifications for " . count($users) . " user(s).\n";
    }
}

