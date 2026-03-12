<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\JobController;
use App\Http\Controllers\ResumeController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// ── Auth (public) ──────────────────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login',    [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me',      [AuthController::class, 'me']);
    });
});

// ── Jobs (public read, protected write) ────────────────────────────────────
Route::get('jobs',          [JobController::class, 'index']);
Route::get('jobs/{job}',    [JobController::class, 'show']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('jobs/my',              [JobController::class, 'myJobs']);
    Route::post('jobs',                [JobController::class, 'store']);
    Route::put('jobs/{job}',           [JobController::class, 'update']);
    Route::delete('jobs/{job}',        [JobController::class, 'destroy']);
    Route::get('jobs/{job}/applicants',[JobController::class, 'applicants']);
});

// ── Resumes (fully protected) ───────────────────────────────────────────────
Route::middleware('auth:sanctum')->prefix('resumes')->group(function () {
    Route::get('/',                    [ResumeController::class, 'index']);
    Route::post('/',                   [ResumeController::class, 'store']);
    Route::get('/general',             [ResumeController::class, 'general']);
    Route::get('/job/{jobId}',         [ResumeController::class, 'byJob']);
    Route::get('/{resume}',            [ResumeController::class, 'show']);
    Route::delete('/{resume}',         [ResumeController::class, 'destroy']);
    Route::get('/{resume}/download',   [ResumeController::class, 'download']);
    Route::post('/{resume}/analyze',   [ResumeController::class, 'analyzeResume']);
});

// ── User profile ────────────────────────────────────────────────────────────
Route::get('users/{user}', [UserController::class, 'show']);

Route::middleware('auth:sanctum')->prefix('users')->group(function () {
    Route::get('/profile',  [UserController::class, 'profile']);
    Route::put('/profile',  [UserController::class, 'update']);
});
