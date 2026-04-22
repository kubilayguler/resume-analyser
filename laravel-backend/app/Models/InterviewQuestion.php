<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class InterviewQuestion extends Model
{
    protected $fillable = [
        'video_interview_id', 'question_text', 'order', 'time_limit_seconds',
    ];

    public function videoInterview(): BelongsTo
    {
        return $this->belongsTo(VideoInterview::class);
    }

    public function responses(): HasMany
    {
        return $this->hasMany(InterviewResponse::class);
    }
}
