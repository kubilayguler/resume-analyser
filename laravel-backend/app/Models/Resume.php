<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Resume extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'job_id',
        'resume_text',
        'original_filename',
        'file_path',
        'mime_type',
        'file_size',
        'analysis_data',
        'analysis_method',
        'category',
        'summary',
        'embedding',
        'is_analyzed',
        'is_general',
        'is_profile',
        'applicant_status',
    ];

    protected function casts(): array
    {
        return [
            'analysis_data' => 'array',
            'is_analyzed'   => 'boolean',
            'is_general'    => 'boolean',
            'is_profile'    => 'boolean',
            'file_size'     => 'integer',
        ];
    }

    // Relationships
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function job(): BelongsTo
    {
        return $this->belongsTo(Job::class, 'job_id');
    }

    // Helpers
    public function isAnalyzed(): bool
    {
        return ! is_null($this->analysis_data);
    }

    public function skills(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(Skill::class);
    }
}
