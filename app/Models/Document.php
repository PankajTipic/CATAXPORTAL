<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $fillable = [
        'user_id',
        'assessment_year',
        'type',
        'title',
        'source',
        'original_filename',
        'stored_path',
        'mime_type',
        'size_bytes',
        'checksum_sha256',
        'status',
        'parsed_data',
        'tags',
    ];

    protected $casts = [
        'parsed_data' => 'array',
        'tags' => 'array',
    ];

    protected $appends = ['formatted_size', 'category_label', 'download_url'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getFormattedSizeAttribute(): string
    {
        $bytes = (int) ($this->size_bytes ?? 0);
        if ($bytes >= 1048576) {
            return number_format($bytes / 1048576, 2) . ' MB';
        }
        if ($bytes >= 1024) {
            return number_format($bytes / 1024, 1) . ' KB';
        }
        return $bytes . ' B';
    }

    public function getCategoryLabelAttribute(): string
    {
        $labels = [
            'form16' => 'Form 16 (Salary TDS)',
            'form26as' => 'Form 26AS (Tax Credit)',
            'ais_tis' => 'AIS / TIS Statement',
            'salary_slip' => 'Salary Slip',
            'investment_proof' => 'Section 80C/80D Proof',
            'capital_gains' => 'Capital Gains P&L',
            'bank_statement' => 'Bank Interest Certificate',
            'pan_card' => 'PAN Card Copy',
            'itr_ack' => 'Past Year ITR Acknowledgement',
            'invoice' => 'Tax Invoice (Filing Receipt)',
            'other' => 'Other Tax Document',
        ];

        return $labels[$this->type] ?? ucwords(str_replace('_', ' ', $this->type));
    }

    public function getDownloadUrlAttribute(): string
    {
        return url("/api/documents/{$this->id}/download");
    }
}
