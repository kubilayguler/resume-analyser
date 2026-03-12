<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('resumes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('job_id')->nullable()->constrained('job_listings')->nullOnDelete();
            $table->text('resume_text');
            $table->string('original_filename', 255);
            $table->string('file_path', 255)->nullable();
            $table->string('mime_type', 120);
            $table->json('analysis_data')->nullable();       // AI analiz sonuçları
            $table->string('analysis_method', 50)->nullable(); // 'model-best' | 'gemini'
            $table->string('category', 100)->nullable();    // Tahmin edilen kategori
            $table->text('summary')->nullable();            // 3-5 cümlelik özet
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('resumes');
    }
};
