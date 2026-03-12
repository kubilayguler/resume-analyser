<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\Resume;
use App\Services\AIService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ResumeWebController extends Controller
{
    public function __construct(private AIService $ai) {}

    /**
     * GET /resumes — Job seeker's resume list + upload form.
     */
    public function index(Request $request): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        $resumes = $user->resumes()->with('job:id,title,company')->latest()->get();
        $jobs    = Job::active()->latest()->get(['id', 'title', 'company']);

        return Inertia::render('Resumes/Index', [
            'resumes' => $resumes,
            'jobs'    => $jobs,
        ]);
    }

    /**
     * POST /resumes — Upload a resume.
     */
    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'resume'     => 'required|file|mimes:pdf,doc,docx|max:10240',
            'job_id'     => 'nullable|integer|exists:job_listings,id',
            'is_general' => 'boolean',
        ]);

        /** @var \App\Models\User $user */
        $user = $request->user();
        $file = $request->file('resume');

        $path = $file->store("resumes/{$user->id}", 'private');

        $resume = $user->resumes()->create([
            'job_id'            => $request->job_id,
            'original_filename' => $file->getClientOriginalName(),
            'file_path'         => $path,
            'mime_type'         => $file->getMimeType(),
            'file_size'         => $file->getSize(),
            'resume_text'       => '',       // extracted lazily during analysis
            'is_general'        => $request->boolean('is_general', true),
            'is_analyzed'       => false,
        ]);

        return redirect('/resumes')->with('success', 'CV başarıyla yüklendi!');
    }

    /**
     * GET /resumes/{resume} — Resume detail / analysis results.
     */
    public function show(Request $request, Resume $resume): Response
    {
        /** @var \App\Models\User $user */
        $user       = $request->user();
        $isEmployer = $user->isEmployer();

        // Employer can only view resumes of their job applicants
        if ($isEmployer) {
            $ownsJob = $resume->job && $resume->job->user_id === $user->id;
            abort_unless($ownsJob, 403);
        } else {
            abort_unless($resume->user_id === $user->id, 403);
        }

        return Inertia::render('Resumes/Show', [
            'resume' => $resume->load(['user:id,username,email', 'job:id,title,company']),
        ]);
    }

    /**
     * DELETE /resumes/{resume}
     */
    public function destroy(Request $request, Resume $resume): RedirectResponse
    {
        abort_unless($resume->user_id === $request->user()->id, 403);

        Storage::disk('private')->delete($resume->file_path);
        $resume->delete();

        return redirect('/resumes')->with('success', 'CV silindi.');
    }

    /**
     * GET /resumes/{resume}/download
     */
    public function download(Request $request, Resume $resume)
    {
        /** @var \App\Models\User $user */
        $user       = $request->user();
        $isEmployer = $user->isEmployer();

        if ($isEmployer) {
            abort_unless($resume->job && $resume->job->user_id === $user->id, 403);
        } else {
            abort_unless($resume->user_id === $user->id, 403);
        }

        return Storage::disk('private')->download($resume->file_path, $resume->original_filename);
    }

    /**
     * POST /resumes/{resume}/analyze — Trigger AI analysis.
     */
    public function analyze(Request $request, Resume $resume): RedirectResponse
    {
        abort_unless($resume->user_id === $request->user()->id, 403);

        $filePath = $resume->file_path;

        try {
            $result = $this->ai->analyzeResume($filePath, $resume->original_filename);

            if (isset($result['error']) && $result['error']) {
                return back()->with('error', 'AI analizi başarısız: ' . $result['error']);
            }

            $resume->update([
                'category'      => $result['category'] ?? $resume->category,
                'summary'       => $result['summary'] ?? null,
                'analysis_data' => $result,
                'is_analyzed'   => true,
            ]);

            return redirect("/resumes/{$resume->id}")->with('success', 'CV analizi tamamlandı!');
        } catch (\Throwable $e) {
            return back()->with('error', 'AI servisi şu an erişilemiyor. Lütfen tekrar deneyin.');
        }
    }
}
