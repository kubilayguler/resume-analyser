<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreJobRequest;
use App\Http\Requests\UpdateJobRequest;
use App\Models\Job;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobController extends Controller
{
    /**
     * GET /api/jobs
     * Herkese açık — aktif ilanlar, filtreleme + sayfalama destekli
     */
    public function index(Request $request): JsonResponse
    {
        $query = Job::with('employer:id,username,email')
            ->active()
            ->latest();

        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(function ($q2) use ($q) {
                $q2->where('title', 'ilike', "%{$q}%")
                   ->orWhere('company', 'ilike', "%{$q}%")
                   ->orWhere('location', 'ilike', "%{$q}%");
            });
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        return response()->json($query->paginate(10));
    }

    /**
     * GET /api/jobs/{job}
     */
    public function show(Job $job): JsonResponse
    {
        return response()->json($job->load('employer:id,username,email'));
    }

    /**
     * POST /api/jobs  — sadece EMPLOYER
     */
    public function store(StoreJobRequest $request): JsonResponse
    {
        $this->authorizeEmployer($request);

        $job = $request->user()->jobListings()->create($request->validated());

        return response()->json($job, 201);
    }

    /**
     * PUT /api/jobs/{job}
     */
    public function update(UpdateJobRequest $request, Job $job): JsonResponse
    {
        $this->authorize('update', $job);

        $job->update($request->validated());

        return response()->json($job->fresh());
    }

    /**
     * DELETE /api/jobs/{job}
     */
    public function destroy(Request $request, Job $job): JsonResponse
    {
        $this->authorize('delete', $job);

        $job->delete();

        return response()->json(['message' => 'Job deleted']);
    }

    /**
     * GET /api/jobs/my  — employer'ın kendi ilanları
     */
    public function myJobs(Request $request): JsonResponse
    {
        $this->authorizeEmployer($request);

        $jobs = $request->user()
            ->jobListings()
            ->withCount('resumes')
            ->latest()
            ->paginate(15);

        return response()->json($jobs);
    }

    /**
     * GET /api/jobs/{job}/applicants  — bu ilana başvuranların özgeçmişleri
     */
    public function applicants(Request $request, Job $job, \App\Services\AIService $aiService): JsonResponse
    {
        $this->authorize('viewApplicants', $job);

        $paginator = $job->resumes()
            ->with('user:id,username,email,title,location,is_open_to_work')
            ->latest()
            ->paginate(20);

        // Compute similarity match if missing
        foreach ($paginator->items() as $resume) {
            if ($resume->analysis_data && !isset($resume->analysis_data['match'])) {
                $cvAnalysis = isset($resume->analysis_data['analysis']) ? $resume->analysis_data['analysis'] : $resume->analysis_data;
                $match = $aiService->calculateSimilarity($cvAnalysis, $job->job_description ?? '');
                if ($match && !isset($match['error'])) {
                    $newData = $resume->analysis_data;
                    $newData['match'] = $match;
                    $resume->analysis_data = $newData;
                    $resume->save();
                }
            }
        }

        return response()->json($paginator);
    }

    // -------------------------------------------------------------------------

    private function authorizeEmployer(Request $request): void
    {
        abort_if(! $request->user()->isEmployer(), 403, 'Only employers can perform this action.');
    }
}
