<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InterviewAssignment extends Model
{
    protected $fillable = ['video_interview_id', 'user_id', 'assigned_by'];

    public function interview(): BelongsTo
    {
        return $this->belongsTo(VideoInterview::class, 'video_interview_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function assignedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_by');
    }
}
