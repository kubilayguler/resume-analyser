<?php

use App\Http\Controllers\Web\AuthWebController;
use App\Http\Controllers\Web\DashboardController;
use App\Http\Controllers\Web\EmployerController;
use App\Http\Controllers\Web\JobWebController;
use App\Http\Controllers\Web\ProfileWebController;
use App\Http\Controllers\Web\ResumeWebController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ── Redirect root ─────────────────────────────────────────────────────────────
Route::get('/', fn () => redirect('/login'));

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

    // Resumes
    Route::get('/resumes',                    [ResumeWebController::class, 'index'])->name('resumes.index');
    Route::post('/resumes',                   [ResumeWebController::class, 'store'])->name('resumes.store');
    Route::get('/resumes/{resume}',           [ResumeWebController::class, 'show'])->name('resumes.show');
    Route::delete('/resumes/{resume}',        [ResumeWebController::class, 'destroy'])->name('resumes.destroy');
    Route::get('/resumes/{resume}/download',  [ResumeWebController::class, 'download'])->name('resumes.download');
    Route::post('/resumes/{resume}/analyze',  [ResumeWebController::class, 'analyze'])->name('resumes.analyze');

    // Profile
    Route::get('/profile',          [ProfileWebController::class, 'show'])->name('profile.show');
    Route::put('/users/profile',    [ProfileWebController::class, 'update'])->name('profile.update');

    // Employer
    Route::get('/employer/applicants', [EmployerController::class, 'applicants'])->name('employer.applicants');
});
