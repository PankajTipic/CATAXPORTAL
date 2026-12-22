<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class UserGuideline extends Model
{
    use HasFactory;

    protected $table = 'user_guidelines';

    protected $fillable = [
        'title',
        'subtitle',
        'sections',
        'checklist',
        'reminder',
        'pdf_path',
        'pdf_original_name',
        'pdf_url',
        'is_active',
        'version',
        'updated_by_user_id',
    ];

    protected $casts = [
        'sections' => 'array',
        'checklist' => 'array',
        'is_active' => 'boolean',
    ];

    public function updatedBy()
    {
        return $this->belongsTo(User::class, 'updated_by_user_id');
    }
}

