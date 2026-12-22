<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use App\Services\NotificationService;
use Carbon\Carbon;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    protected NotificationService $notificationService;

    public function __construct(NotificationService $notificationService)
    {
        $this->notificationService = $notificationService;
    }

    /**
     * Get user notifications and reminders.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        // Automatically sync smart reminders so data is always fresh
        $this->notificationService->generateSmartRemindersForUser($user);

        $filter = $request->query('filter', 'all'); // all, unread, reminders, urgent
        $track = $request->query('track', 'all');   // all, self, hire_ca

        $query = AppNotification::where('user_id', $user->id)
            ->active();

        if ($track && $track !== 'all') {
            $query->forTrack($track);
        }

        if ($filter === 'unread') {
            $query->unread();
        } elseif ($filter === 'reminders') {
            $query->reminders();
        } elseif ($filter === 'urgent') {
            $query->urgent();
        }

        $notifications = $query->orderBy('priority', 'asc') // urgent first, then high
            ->orderBy('due_date', 'asc')
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get();

        // Calculate counts
        $unreadCount = AppNotification::where('user_id', $user->id)->active()->unread();
        if ($track && $track !== 'all') {
            $unreadCount->forTrack($track);
        }
        $totalUnread = $unreadCount->count();

        $urgentCount = AppNotification::where('user_id', $user->id)->active()->unread()->urgent();
        if ($track && $track !== 'all') {
            $urgentCount->forTrack($track);
        }
        $totalUrgent = $urgentCount->count();

        $remindersCount = AppNotification::where('user_id', $user->id)->active()->reminders();
        if ($track && $track !== 'all') {
            $remindersCount->forTrack($track);
        }
        $totalReminders = $remindersCount->count();

        // Specific track counts for tab badges
        $selfUnreadCount = AppNotification::where('user_id', $user->id)->active()->unread()->forTrack('self')->count();
        $hireCaUnreadCount = AppNotification::where('user_id', $user->id)->active()->unread()->forTrack('hire_ca')->count();
        $noticesUnreadCount = AppNotification::where('user_id', $user->id)->active()->unread()->where('category', 'itd_notice')->count();

        // Get top upcoming deadlines for the active track
        $deadlinesQuery = AppNotification::where('user_id', $user->id)
            ->active()
            ->reminders()
            ->where('due_date', '>=', Carbon::today()->format('Y-m-d'));
        if ($track && $track !== 'all') {
            $deadlinesQuery->forTrack($track);
        }
        $upcomingDeadlines = $deadlinesQuery->orderBy('due_date', 'asc')
            ->limit(5)
            ->get();

        return response()->json([
            'status' => 'success',
            'track' => $track,
            'unread_count' => $totalUnread,
            'urgent_count' => $totalUrgent,
            'reminders_count' => $totalReminders,
            'self_unread_count' => $selfUnreadCount,
            'hire_ca_unread_count' => $hireCaUnreadCount,
            'notices_unread_count' => $noticesUnreadCount,
            'data' => $notifications,
            'upcoming_deadlines' => $upcomingDeadlines,
        ]);
    }

    /**
     * Mark a single notification as read.
     */
    public function markAsRead($id, Request $request)
    {
        $user = $request->user();
        $notification = AppNotification::where('user_id', $user->id)->findOrFail($id);

        $notification->update([
            'is_read' => true,
            'read_at' => Carbon::now(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Notification marked as read',
            'unread_count' => AppNotification::where('user_id', $user->id)->unread()->count(),
        ]);
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllAsRead(Request $request)
    {
        $user = $request->user();

        AppNotification::where('user_id', $user->id)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => Carbon::now(),
            ]);

        return response()->json([
            'status' => 'success',
            'message' => 'All notifications marked as read',
            'unread_count' => 0,
        ]);
    }

    /**
     * Dismiss / hide a notification.
     */
    public function dismiss($id, Request $request)
    {
        $user = $request->user();
        $notification = AppNotification::where('user_id', $user->id)->findOrFail($id);

        $notification->update([
            'is_dismissed' => true,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Notification dismissed',
            'unread_count' => AppNotification::where('user_id', $user->id)->unread()->count(),
        ]);
    }

    /**
     * Helper to populate rich realistic test reminders for demo / evaluation.
     */
    public function seedSampleReminders(Request $request)
    {
        $user = $request->user();

        // 1. Advance Tax reminder
        $this->notificationService->notify($user, [
            'type' => 'deadline',
            'category' => 'advance_tax',
            'title' => 'Advance Tax 4th Instalment Due: March 15',
            'message' => 'Quarter 4 Advance Tax (100% of estimated annual tax liability) is due on March 15. Pay on time to avoid penal interest u/s 234B & 234C.',
            'action_url' => '/dashboard',
            'action_label' => 'Calculate & Pay',
            'priority' => 'urgent',
            'due_date' => Carbon::today()->addDays(5)->format('Y-m-d'),
            'metadata' => ['key' => 'sample_adv_tax'],
        ]);

        // 2. Action Required: Missing Form 16 Part B
        $this->notificationService->notify($user, [
            'type' => 'action_required',
            'category' => 'missing_doc',
            'title' => 'Action Required: Upload Form 16 Part B',
            'message' => 'Your assigned Tax Agent Rahul Sharma noted that your Form 16 upload only includes Part A. Please upload Part B (Salary Breakup) to enable full deduction claiming.',
            'action_url' => '/documents',
            'action_label' => 'Upload Part B Now',
            'priority' => 'urgent',
            'due_date' => Carbon::today()->addDays(2)->format('Y-m-d'),
            'metadata' => ['key' => 'sample_missing_doc'],
        ]);

        // 3. Review & Approve return
        $this->notificationService->notify($user, [
            'type' => 'action_required',
            'category' => 'review_approval',
            'title' => 'ITR Computation Ready for Your Approval',
            'message' => 'Tax Agent Rahul Sharma has finalized your tax computation showing a Net Refund of ₹18,420 under the New Regime. Please sign off to e-file.',
            'action_url' => '/agent/hire',
            'action_label' => 'Review & Sign Off',
            'priority' => 'high',
            'due_date' => Carbon::today()->addDays(3)->format('Y-m-d'),
            'metadata' => ['key' => 'sample_review_draft'],
        ]);

        // 4. ITD Notice DIN Reminder
        $this->notificationService->notify($user, [
            'type' => 'notice',
            'category' => 'itd_notice',
            'title' => 'Income Tax Notice u/s 143(1) CPC Bengaluru',
            'message' => 'Intimation received regarding mismatch in TDS credit reported in 26AS vs salary claimed. Submit response before due date to avoid automated demand order.',
            'action_url' => '/notices',
            'action_label' => 'View Notice Details',
            'priority' => 'urgent',
            'due_date' => Carbon::today()->addDays(12)->format('Y-m-d'),
            'metadata' => ['key' => 'sample_itd_notice'],
        ]);

        // 5. ITR-U 24-Month Window closing reminder
        $this->notificationService->notify($user, [
            'type' => 'compliance',
            'category' => 'itr_deadline',
            'title' => 'Updated Return (ITR-U) Deadline for AY 2024-25',
            'message' => 'The statutory 24-month window for filing Updated Return (ITR-U) u/s 139(8A) closes on March 31. Declare any omitted interest or crypto gains.',
            'action_url' => '/dashboard',
            'action_label' => 'File ITR-U',
            'priority' => 'normal',
            'due_date' => Carbon::today()->addDays(25)->format('Y-m-d'),
            'metadata' => ['key' => 'sample_itru_deadline'],
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Smart notifications and reminders seeded successfully',
        ]);
    }
}

