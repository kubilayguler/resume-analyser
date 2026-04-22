<?php

use App\Http\Controllers\Web\ApplicantController;
use App\Http\Controllers\Web\AuthWebController;
use App\Http\Controllers\Web\AssessmentController;
use App\Http\Controllers\Web\DashboardController;
use App\Http\Controllers\Web\EmployerController;
use App\Http\Controllers\Web\JobWebController;
use App\Http\Controllers\Web\NotificationController;
use App\Http\Controllers\Web\ProfileWebController;
use App\Http\Controllers\Web\ResumeWebController;
use App\Http\Controllers\Web\VideoInterviewController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Web\WelcomeController;

// ── Redirect root ─────────────────────────────────────────────────────────────
Route::get('/', [WelcomeController::class, 'index']);

// ── Guest routes ─────────────────────────────────────────────────────────────
Route::middleware('guest')->group(function () {
    Route::get('/login',    [AuthWebController::class, 'loginForm'])->name('login');
    Route::post('/login',   [AuthWebController::class, 'login']);
    Route::get('/register', [AuthWebController::class, 'registerForm'])->name('register');
    Route::post('/register',[AuthWebController::class, 'register']);
});

// ── Authenticated routes ──────────────────────────────────────────────────────
Route::middleware('auth')->group(function () {
    // Logout
    Route::post('/logout', [AuthWebController::class, 'logout'])->name('logout');

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Jobs — public read
    Route::get('/jobs',              [JobWebController::class, 'index'])->name('jobs.index');
    Route::get('/jobs/create',       [JobWebController::class, 'create'])->name('jobs.create');
    Route::post('/jobs',             [JobWebController::class, 'store'])->name('jobs.store');
    Route::get('/jobs/{job}',        [JobWebController::class, 'show'])->name('jobs.show');
    Route::get('/jobs/{job}/edit',   [JobWebController::class, 'edit'])->name('jobs.edit');
    Route::put('/jobs/{job}',        [JobWebController::class, 'update'])->name('jobs.update');
    Route::delete('/jobs/{job}',     [JobWebController::class, 'destroy'])->name('jobs.destroy');
    Route::patch('/jobs/{job}/toggle',[JobWebController::class, 'toggle'])->name('jobs.toggle');
    Route::post('/jobs/{job}/apply', [JobWebController::class, 'apply'])->name('jobs.apply');
    Route::delete('/jobs/{job}/withdraw', [JobWebController::class, 'withdraw'])->name('jobs.withdraw');

    // Resumes
    Route::get('/resumes',                    [ResumeWebController::class, 'index'])->name('resumes.index');
    Route::post('/resumes',                   [ResumeWebController::class, 'store'])->name('resumes.store');
    Route::get('/resumes/{resume}',           [ResumeWebController::class, 'show'])->name('resumes.show');
    Route::delete('/resumes/{resume}',        [ResumeWebController::class, 'destroy'])->name('resumes.destroy');
    Route::get('/resumes/{resume}/download',  [ResumeWebController::class, 'download'])->name('resumes.download');
    Route::post('/resumes/{resume}/analyze',  [ResumeWebController::class, 'analyze'])->name('resumes.analyze');
    Route::patch('/resumes/{resume}/status',  [ResumeWebController::class, 'updateStatus'])->name('resumes.status');

    // Profile
    Route::get('/profile',          [ProfileWebController::class, 'show'])->name('profile.show');
    Route::put('/users/profile',    [ProfileWebController::class, 'update'])->name('profile.update');

    // Employer
    Route::get('/employer/applicants',  [EmployerController::class, 'applicants'])->name('employer.applicants');
    Route::get('/employer/candidates',  [EmployerController::class, 'candidates'])->name('employer.candidates');

    // Notifications
    Route::get('/notifications',          [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/read-all',[NotificationController::class, 'readAll'])->name('notifications.read-all');

    // Applicant
    Route::get('/applicant/applications', [ApplicantController::class, 'applications'])->name('applicant.applications');

    // Assessments
    Route::get('/assessments',                                [AssessmentController::class, 'index'])->name('assessments.index');
    Route::get('/assessments/create',                         [AssessmentController::class, 'create'])->name('assessments.create');
    Route::post('/assessments',                               [AssessmentController::class, 'store'])->name('assessments.store');
    Route::post('/assessments/generate-questions',            [AssessmentController::class, 'generateQuestions'])->name('assessments.generate-questions');
    Route::get('/assessments/{assessment}',                   [AssessmentController::class, 'show'])->name('assessments.show');
    Route::delete('/assessments/{assessment}',                [AssessmentController::class, 'destroy'])->name('assessments.destroy');
    Route::get('/assessments/{assessment}/take',              [AssessmentController::class, 'take'])->name('assessments.take');
    Route::post('/assessments/{assessment}/assign',           [AssessmentController::class, 'assign'])->name('assessments.assign');
    Route::post('/assessments/{assessment}/submit',           [AssessmentController::class, 'submit'])->name('assessments.submit');
    Route::get('/assessments/{assessment}/result',            [AssessmentController::class, 'result'])->name('assessments.result');

    // Video Interviews
    Route::get('/interviews',                                           [VideoInterviewController::class, 'index'])->name('interviews.index');
    Route::get('/interviews/create',                                    [VideoInterviewController::class, 'create'])->name('interviews.create');
    Route::post('/interviews',                                          [VideoInterviewController::class, 'store'])->name('interviews.store');
    Route::get('/interviews/{interview}',                               [VideoInterviewController::class, 'show'])->name('interviews.show');
    Route::delete('/interviews/{interview}',                            [VideoInterviewController::class, 'destroy'])->name('interviews.destroy');
    Route::get('/interviews/{interview}/take',                          [VideoInterviewController::class, 'take'])->name('interviews.take');
    Route::post('/interviews/{interview}/assign',                       [VideoInterviewController::class, 'assign'])->name('interviews.assign');
    Route::post('/interviews/questions/{question}/respond',             [VideoInterviewController::class, 'respond'])->name('interviews.respond');
    Route::get('/interviews/questions/{question}/response/{user}',      [VideoInterviewController::class, 'streamResponse'])->name('interviews.stream');
// Route for asynchronously auto-filling user profile from analyzed CV      
    Route::post('/resumes/{resume}/auto-fill', [App\Http\Controllers\Web\ResumeWebController::class, 'autoFillProfile'])->name('resumes.autofill');

});

