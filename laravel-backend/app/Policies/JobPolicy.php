<?php

namespace App\Policies;

use App\Models\Job;
use App\Models\User;

class JobPolicy
{
    /**
     * Sadece ilanı oluşturan employer güncelleyebilir.
     */
    public function update(User $user, Job $job): bool
    {
        return $user->id === $job->user_id;
    }

    /**
     * Sadece ilanı oluşturan employer silebilir.
     */
    public function delete(User $user, Job $job): bool
    {
        return $user->id === $job->user_id;
    }

    /**
     * Sadece ilanı oluşturan employer başvuranları görebilir.
     */
    public function viewApplicants(User $user, Job $job): bool
    {
        return $user->id === $job->user_id;
    }
}
