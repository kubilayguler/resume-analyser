<?php

namespace App\Providers;

use App\Models\Job;
use App\Models\Resume;
use App\Policies\JobPolicy;
use App\Policies\ResumePolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(Job::class, JobPolicy::class);
        Gate::policy(Resume::class, ResumePolicy::class);
    }
}
