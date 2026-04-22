<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Job;
use App\Models\Resume;

$job = Job::where('title', 'Test Infinite Scroll Job 1')->first();

if ($job) {
    echo "Found Job: {$job->title}\n";
    for ($i = 1; $i <= 15; $i++) {
        $applicant = new User();
        $applicant->username = "infinite{$i}";
        $applicant->email = "infinite{$i}_{$job->id}@example.com";
        $applicant->password = bcrypt('password');
        $applicant->role = 'JOB_SEEKER';
        $applicant->save();

        $resume = new Resume();
        $resume->user_id = $applicant->id;
        $resume->job_id = $job->id;
        $resume->file_path = "dummy_resume_job1_{$i}.pdf";
        $resume->original_filename = "dummy_resume_job1_{$i}.pdf";
        $resume->mime_type = "application/pdf";
        $resume->file_size = rand(1000, 5000);
        $resume->resume_text = "This is dummy resume text for testing pagination {$i}";
        $resume->applicant_status = collect(['applied', 'reviewing', 'shortlisted', 'rejected'])->random();
        $resume->save();
    }
    echo "15 applications created successfully.\n";
} else {
    echo "Job not found.\n";
}
