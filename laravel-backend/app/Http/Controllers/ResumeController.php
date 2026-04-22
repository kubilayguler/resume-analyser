<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreResumeRequest;
use App\Models\Job;
use App\Models\Resume;
use App\Services\AIService;
use App\Services\FileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ResumeController extends Controller
{
    public function __construct(
        private readonly FileService $fileService,
        private readonly AIService $aiService,
    ) {}

    /**
     * GET /api/resumes
     */
    public function index(Request $request): JsonResponse
    {
        $resumes = $request->user()
            ->resumes()
            ->with('job:id,title,company')
            ->latest()
            ->get()
            ->map(fn ($r) => $this->formatResume($r));

        return response()->json($resumes);
    }

    /**
     * GET /api/resumes/{resume}
     */
    public function show(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('view', $resume);

        return response()->json($this->formatResume($resume->load('job:id,title,company')));
    }

    /**
     * POST /api/resumes
     */
    public function store(StoreResumeRequest $request): JsonResponse
    {
        $stored = $this->fileService->storeAndExtract(
            $request->file('file'),
            $request->user()->id
        );

        $resume = Resume::create([
            'user_id'           => $request->user()->id,
            'job_id'            => $request->input('job_id'),
            'resume_text'       => $stored['text'],
            'original_filename' => $stored['original_filename'],
            'file_path'         => $stored['path'],
            'mime_type'         => $stored['mime_type'],
        ]);

        return response()->json($this->formatResume($resume), 201);
    }

    /**
     * DELETE /api/resumes/{resume}
     */
    public function destroy(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('delete', $resume);

        if ($resume->file_path) {
            $this->fileService->delete($resume->file_path);
        }

        $resume->delete();

        return response()->json(['message' => 'Resume deleted']);
    }

    /**
     * GET /api/resumes/{resume}/download
     */
    public function download(Request $request, Resume $resume): StreamedResponse
    {
        $this->authorize('view', $resume);

        abort_unless(
            Storage::disk('private')->exists($resume->file_path),
            404,
            'File not found'
        );

        return Storage::disk('private')->download(
            $resume->file_path,
            $resume->original_filename
        );
    }

    /**
     * GET /api/resumes/job/{jobId}
     */
    public function byJob(Request $request, int $jobId): JsonResponse
    {
        $resume = Resume::where('user_id', $request->user()->id)
            ->where('job_id', $jobId)
            ->with('job:id,title,company')
            ->firstOrFail();

        return response()->json($this->formatResume($resume));
    }

    /**
     * GET /api/resumes/general
     */
    public function general(Request $request): JsonResponse
    {
        $resume = Resume::where('user_id', $request->user()->id)
            ->whereNull('job_id')
            ->latest()
            ->firstOrFail();

        return response()->json($this->formatResume($resume));
    }

    /**
     * POST /api/resumes/{resume}/analyze
     */
    public function analyzeResume(Request $request, Resume $resume): JsonResponse
    {
        $this->authorize('view', $resume);

        // İş ilanına bağlıysa job_description'ı al
        $jobDescription = null;
        if ($resume->job_id) {
            $job = Job::find($resume->job_id);
            $jobDescription = $job?->job_description;
        }

        $result = $this->aiService->analyzeResume(
            $resume->file_path,
            $resume->original_filename,
            $jobDescription
        );

        if ($result['error']) {
            return response()->json(['message' => $result['error']], 503);
        }

        // Analiz sonuçlarını DB'ye kaydet
        $analysisData = $result['analysis'] ?? null;
        if (is_array($analysisData) && isset($result['match'])) {
            $analysisData['match'] = $result['match'];
        }

        $resume->update([
            'analysis_data'   => $analysisData,
            'analysis_method' => 'gemini',
            'category'        => $result['category'] ?? $resume->category,
            'summary'         => $result['summary'] ?? null,
            'embedding'       => isset($result['embedding']) ? json_encode($result['embedding']) : null,
        ]);

        return response()->json(array_merge(
            $this->formatResume($resume->fresh()->load('job:id,title,company')),
            ['match' => $result['match'] ?? null]
        ));
    }

    // -------------------------------------------------------------------------

    private function formatResume(Resume $resume): array
    {
        return [
            'id'                => $resume->id,
            'original_filename' => $resume->original_filename,
            'mime_type'         => $resume->mime_type,
            'category'          => $resume->category,
            'summary'           => $resume->summary,
            'analysis_method'   => $resume->analysis_method,
            'is_analyzed'       => $resume->isAnalyzed(),
            'job'               => $resume->relationLoaded('job') ? $resume->job : null,
            'created_at'        => $resume->created_at,
            'updated_at'        => $resume->updated_at,
        ];
    }
}
