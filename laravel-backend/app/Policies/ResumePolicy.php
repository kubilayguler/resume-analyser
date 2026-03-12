<?php

namespace App\Policies;

use App\Models\Resume;
use App\Models\User;

class ResumePolicy
{
    /**
     * Sadece özgeçmişin sahibi görebilir (veya ilanın employer'ı).
     */
    public function view(User $user, Resume $resume): bool
    {
        if ($user->id === $resume->user_id) {
            return true;
        }

        // İlanın employer'ı da görebilir
        if ($resume->job_id) {
            return $resume->job?->user_id === $user->id;
        }

        return false;
    }

    /**
     * Sadece özgeçmişin sahibi silebilir.
     */
    public function delete(User $user, Resume $resume): bool
    {
        return $user->id === $resume->user_id;
    }
}
