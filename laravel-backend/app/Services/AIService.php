<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class AIService
{
    private string $baseUrl;

    public function __construct()
    {
        $this->baseUrl = rtrim(config('services.ai.url', env('AI_SERVICE_URL', 'http://localhost:8000')), '/');
    }

    /**
     * CV dosyasını FastAPI /analyze endpoint'ine gönderir.
     * Gemini analizi + kategori tahminini + opsiyonel match skorunu döndürür.
     *
     * @param  string      $storagePath    Storage 'private' diskindeki göreli yol (örn. resumes/1/uuid_cv.pdf)
     * @param  string      $originalFilename
     * @param  string|null $jobDescription İş ilanı metni (match skoru için opsiyonel)
     * @return array{category: ?string, analysis: mixed, summary: ?string, match: mixed, error: ?string}
     */
    public function analyzeResume(
        string $storagePath,
        string $originalFilename,
        ?string $jobDescription = null
    ): array {
        $absolutePath = Storage::disk('private')->path($storagePath);

        if (!file_exists($absolutePath)) {
            return $this->errorResponse("Resume file not found on disk: {$absolutePath}");
        }

        try {
            $request = Http::timeout(120)
                ->attach('cv_file', fopen($absolutePath, 'r'), $originalFilename);

            if ($jobDescription && trim($jobDescription) !== '') {
                $request = $request->attach('job_description', $jobDescription, 'job_description.txt');
            }

            $response = $request->post("{$this->baseUrl}/analyze");

            if ($response->successful()) {
                return array_merge(['error' => null], $response->json());
            }

            Log::warning('AIService: /analyze returned non-2xx', [
                'status' => $response->status(),
                'body'   => $response->body(),
            ]);

            return $this->errorResponse("AI service error ({$response->status()}): " . $response->body());
        } catch (\Exception $e) {
            Log::error('AIService: /analyze connection error', ['message' => $e->getMessage()]);
            return $this->errorResponse('AI service is unavailable: ' . $e->getMessage());
        }
    }

    /**
     * CV metnini FastAPI /predict-category endpoint'ine gönderir.
     *
     * @param  string $resumeText Çıkarılmış CV metni
     * @return string|null        Tahmin edilen kategori veya null
     */
    public function predictCategory(string $resumeText): ?string
    {
        if (empty(trim($resumeText))) {
            return null;
        }

        try {
            $response = Http::timeout(30)
                ->post("{$this->baseUrl}/predict-category", ['text' => $resumeText]);

            if ($response->successful()) {
                return $response->json('category');
            }

            Log::warning('AIService: /predict-category returned non-2xx', [
                'status' => $response->status(),
            ]);

            return null;
        } catch (\Exception $e) {
            Log::error('AIService: /predict-category connection error', ['message' => $e->getMessage()]);
            return null;
        }
    }

    private function errorResponse(string $message): array
    {
        return [
            'category' => null,
            'analysis' => null,
            'summary'  => null,
            'match'    => null,
            'error'    => $message,
        ];
    }
}
