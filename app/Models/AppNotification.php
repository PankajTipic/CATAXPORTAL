<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Carbon\Carbon;

class AppNotification extends Model
{
    use HasFactory;

    protected $table = 'app_notifications';

    protected $fillable = [
        'user_id',
        'type',
        'category',
        'track',
        'title',
        'message',
        'action_url',
        'action_label',
        'priority',
        'is_read',
        'read_at',
        'due_date',
        'is_dismissed',
        'metadata',
    ];

    protected $casts = [
        'is_read' => 'boolean',
        'is_dismissed' => 'boolean',
        'read_at' => 'datetime',
        'due_date' => 'date:Y-m-d',
        'metadata' => 'array',
    ];

    protected $appends = ['days_left', 'is_overdue'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getDaysLeftAttribute(): ?int
    {
        if (!$this->due_date) {
            return null;
        }

        $due = Carbon::parse($this->due_date)->startOfDay();
        $today = Carbon::today();

        return (int) $today->diffInDays($due, false);
    }

    public function getIsOverdueAttribute(): bool
    {
        if (!$this->due_date) {
            return false;
        }

        return Carbon::parse($this->due_date)->startOfDay()->isPast() && !Carbon::parse($this->due_date)->isToday();
    }

    public function scopeActive($query)
    {
        return $query->where('is_dismissed', false);
    }

    public function scopeUnread($query)
    {
        return $query->where('is_read', false)->where('is_dismissed', false);
    }

    public function scopeUrgent($query)
    {
        return $query->whereIn('priority', ['urgent', 'high'])->where('is_dismissed', false);
    }

    public function scopeReminders($query)
    {
        return $query->whereNotNull('due_date')->where('is_dismissed', false);
    }

    public function scopeForTrack($query, ?string $track)
    {
        if (!$track || $track === 'all') {
            return $query;
        }

        if ($track === 'self') {
            return $query->whereIn('track', ['self', 'both']);
        }

        if ($track === 'hire_ca' || $track === 'agent') {
            return $query->whereIn('track', ['hire_ca', 'both']);
        }

        return $query->where('track', $track);
    }
}

