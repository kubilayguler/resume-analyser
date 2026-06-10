<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Job extends Model
{
    use HasFactory;

    protected $table = 'job_listings';

    protected $fillable = [
        'user_id',
        'title',
        'job_description',
        'requirements',
        'location',
        'company',
        'category',
        'salary_min',
        'salary_max',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active'  => 'boolean',
            'salary_min' => 'integer',
            'salary_max' => 'integer',
        ];
    }

    /**
     * Map frontend field name to DB column.
     */
    public function getDescriptionAttribute(): ?string
    {
        return $this->job_description;
    }

    // Relationships
    public function employer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function resumes(): HasMany
    {
        return $this->hasMany(Resume::class, 'job_id');
    }

    public function videoInterviews(): HasMany
    {
        return $this->hasMany(VideoInterview::class, 'job_id');
    }

    public function assessments(): HasMany
    {
        return $this->hasMany(Assessment::class, 'job_id');
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function skills(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    {
        return $this->belongsToMany(Skill::class);
    }
}
