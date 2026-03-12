<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->text('requirements')->nullable()->after('job_description');
            $table->integer('salary_min')->nullable()->after('requirements');
            $table->integer('salary_max')->nullable()->after('salary_min');
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->boolean('is_analyzed')->default(false)->after('summary');
            $table->boolean('is_general')->default(true)->after('is_analyzed');
            $table->bigInteger('file_size')->default(0)->after('is_general');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('job_listings', function (Blueprint $table) {
            $table->dropColumn(['requirements', 'salary_min', 'salary_max']);
        });

        Schema::table('resumes', function (Blueprint $table) {
            $table->dropColumn(['is_analyzed', 'is_general', 'file_size']);
        });
    }
};
