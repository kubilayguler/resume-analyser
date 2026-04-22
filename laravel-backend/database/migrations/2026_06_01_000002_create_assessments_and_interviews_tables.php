<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ── Assessments (employer-created skill tests) ──────────────────────
        Schema::create('assessments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_id')->nullable()->constrained('job_listings')->nullOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('time_limit_minutes')->default(30);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // ── Assessment Questions ─────────────────────────────────────────────
        Schema::create('assessment_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('assessments')->cascadeOnDelete();
            $table->text('question_text');
            $table->string('question_type', 30)->default('multiple_choice'); // multiple_choice | open_text
            $table->json('options')->nullable();          // [{label, value}]
            $table->string('correct_answer', 255)->nullable();  // for multiple_choice
            $table->unsignedSmallInteger('order')->default(0);
            $table->timestamps();
        });

        // ── Assessment Submissions (candidate attempts) ──────────────────────
        Schema::create('assessment_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assessment_id')->constrained('assessments')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->unsignedTinyInteger('score')->nullable();  // 0-100
            $table->json('answers')->nullable();               // [{question_id, answer}]
            $table->timestamps();
        });

        // ── Video Interviews ─────────────────────────────────────────────────
        Schema::create('video_interviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('job_id')->nullable()->constrained('job_listings')->nullOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('title', 255);
            $table->text('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // ── Interview Questions ──────────────────────────────────────────────
        Schema::create('interview_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('video_interview_id')->constrained('video_interviews')->cascadeOnDelete();
            $table->text('question_text');
            $table->unsignedSmallInteger('order')->default(0);
            $table->unsignedSmallInteger('time_limit_seconds')->default(120);
            $table->timestamps();
        });

        // ── Interview Responses (per-question video uploads) ─────────────────
        Schema::create('interview_responses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('interview_question_id')->constrained('interview_questions')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('video_path', 500)->nullable();
            $table->unsignedSmallInteger('duration_seconds')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();

            $table->unique(['interview_question_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('interview_responses');
        Schema::dropIfExists('interview_questions');
        Schema::dropIfExists('video_interviews');
        Schema::dropIfExists('assessment_submissions');
        Schema::dropIfExists('assessment_questions');
        Schema::dropIfExists('assessments');
    }
};
