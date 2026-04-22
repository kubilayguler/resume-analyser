<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Job;
use App\Models\Resume;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

echo "Seeding start...\n";

$employer = User::where('role', 'EMPLOYER')->first();
if (!$employer) {
    echo "Creating employer...\n";
    $employer = User::create([
        'name' => 'Demo Employer',
        'email' => 'employer@demo.com',
        'password' => Hash::make('password'),
        'role' => 'EMPLOYER',
        'email_verified_at' => now(),
        'remember_token' => Str::random(10),
    ]);
} else {
    echo "Employer exists: {$employer->email}\n";
}

$jobCount = Job::count();
if ($jobCount < 30) {
    echo "Creating jobs...\n";
    for ($i = 1; $i <= 30; $i++) {
        Job::create([
            'user_id' => $employer->id,
            'title' => "Test Infinite Scroll Job {$i}",
            'job_description' => "This is a detailed dummy description pointing out the features of software engineering for role number {$i}. It exists solely for pagination testing.",
            'requirements' => "Requirement 1, Requirement 2, Skill {$i}",
            'location' => 'Istanbul / Remote',
            'company' => "Tech Corp {$i}",
            'category' => 'Software Development',
            'salary_min' => rand(10000, 30000),
            'salary_max' => rand(40000, 90000),
            'is_active' => true,
        ]);
    }
    echo "30 dummy jobs created successfully.\n";
} else {
    echo "Already have jobs in DB.\n";
}

$applicant = User::where('role', 'JOB_SEEKER')->first();
if (!$applicant) {
    echo "Creating applicant...\n";
    $applicant = User::create([
        'name' => 'Demo Applicant',
        'email' => 'applicant@demo.com',
        'password' => Hash::make('password'),
        'role' => 'JOB_SEEKER',
        'email_verified_at' => now(),
        'remember_token' => Str::random(10),
    ]);
} else {
    echo "Applicant exists: {$applicant->email}\n";
}

$resumeCount = Resume::count();
if ($resumeCount < 20) {
    echo "Creating 25 job applications for applicant...\n";
    $jobs = Job::inRandomOrder()->limit(25)->get();
    foreach ($jobs as $idx => $job) {
        $resume = new Resume();
        $resume->user_id = $applicant->id;
        $resume->job_id = $job->id;
        $resume->file_path = "dummy_resume_{$idx}.pdf";
        $resume->original_filename = "dummy_resume_{$idx}.pdf";
        $resume->mime_type = "application/pdf";
        $resume->file_size = rand(1000, 5000);
        $resume->resume_text = "This is dummy resume text for testing pagination {$idx}";
        $resume->applicant_status = collect(['applied', 'reviewing', 'shortlisted', 'rejected'])->random();
        $resume->save();
    }
    echo "25 job applications created successfully.\n";
}

echo "Done!\n";
