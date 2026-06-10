<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreJobRequest;
use App\Http\Requests\UpdateJobRequest;
use App\Models\Job;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class JobController extends Controller
{
    /**
     * GET /jobs  — Inertia sayfası
     * Employer: kendi ilanları (withCount)
     * Candidate: aktif ilanlar (public)
     */
    public function index(Request $request): InertiaResponse
    {
        $user = $request->user();

        if ($user?->isEmployer()) {
            // ── EMPLOYER ───────────────────────────────────────────────
            $query = $user->jobListings()
                ->withCount([
                    // Başvuru sayısı
                    'resumes as applications_count',

                    // AI match sayısı: analysis_data içinde 'match' key'i olan CV'ler
                    'resumes as ai_match_count' => fn ($q) => $q
                        ->whereNotNull('analysis_data->match'),

                    // Video mülakat sayısı
                    'videoInterviews as interviews_count',
                ])
                ->latest();

            // Arama filtresi
            if ($request->filled('search')) {
                $s = $request->search;
                $query->where(fn ($q) =>
                    $q->where('title',    'ilike', "%{$s}%")
                      ->orWhere('location', 'ilike', "%{$s}%")
                );
            }

            // Şehir filtresi
            if ($request->filled('location')) {
                $query->where('location', 'ilike', '%' . $request->location . '%');
            }

            // Status filtresi
            if ($request->filled('status')) {
                $statuses = (array) $request->status;
                $query->where(function ($q) use ($statuses) {
                    foreach ($statuses as $status) {
                        match (strtoupper($status)) {
                            'ACTIVE' => $q->orWhere('is_active', true),
                            'DRAFT'  => $q->orWhere(fn ($q2) =>
                                            $q2->where('is_active', false)
                                               ->where('status', 'DRAFT')),
                            'CLOSED' => $q->orWhere(fn ($q2) =>
                                            $q2->where('is_active', false)
                                               ->where('status', '!=', 'DRAFT')),
                            default  => null,
                        };
                    }
                });
            }

            // Department / experience filtresi
            if ($request->filled('department')) {
                $query->where('department', $request->department);
            }
            if ($request->filled('experience')) {
                $query->where('experience_level', $request->experience);
            }

            // Sort
            match ($request->sort) {
                'oldest'      => $query->oldest(),
                'most_applied'=> $query->orderByDesc('applications_count'),
                default       => $query->latest(),
            };

            $jobs = $query->paginate(15)->withQueryString();

            return Inertia::render('Jobs/Index', [
                'jobs'    => $jobs,
                'filters' => $request->only([
                    'search', 'location', 'status', 'department',
                    'experience', 'sort',
                ]),
            ]);
        }

        // ── CANDIDATE (public) ──────────────────────────────────────────
        $query = Job::with('employer:id,username,email')
            ->active();

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(fn ($q) =>
                $q->where('title',    'ilike', "%{$s}%")
                  ->orWhere('company', 'ilike', "%{$s}%")
                  ->orWhere('location', 'ilike', "%{$s}%")
            );
        }

        if ($request->filled('category'))   $query->where('category', $request->category);
        if ($request->filled('location'))   $query->where('location', 'ilike', '%' . $request->location . '%');
        if ($request->filled('experience')) $query->where('experience_level', $request->experience);
        if ($request->filled('sector'))     $query->where('sector', $request->sector);
        if ($request->filled('department')) $query->where('department', $request->department);
        if ($request->filled('education'))  $query->where('education_level', $request->education);
        if ($request->filled('language'))   $query->where('language', $request->language);
        if ($request->filled('remoteOnly') && $request->remoteOnly === 'true') {
            $query->where('work_preference', 'Remote');
        }

        if ($request->filled('jobType')) {
            $query->whereIn('job_type', (array) $request->jobType);
        }
        if ($request->filled('workPreference')) {
            $query->whereIn('work_preference', (array) $request->workPreference);
        }

        if ($request->filled('date')) {
            $query->where('created_at', '>=', match ($request->date) {
                'Past 24 Hours' => now()->subDay(),
                'Past Week'     => now()->subWeek(),
                'Past Month'    => now()->subMonth(),
                default         => now()->subYears(100),
            });
        }

        match ($request->sort) {
            'oldest'      => $query->oldest(),
            'salary_high' => $query->orderByDesc('salary_max'),
            default       => $query->latest(),
        };

        // has_applied flag'i ekle (giriş yapmış kullanıcı için)
        if ($user) {
            $appliedJobIds = $user->resumes()
                ->whereNotNull('job_id')
                ->pluck('job_id')
                ->toArray();

            $jobs = $query->paginate(15)->withQueryString();
            $jobs->getCollection()->transform(function ($job) use ($appliedJobIds) {
                $job->has_applied = in_array($job->id, $appliedJobIds);
                return $job;
            });
        } else {
            $jobs = $query->paginate(15)->withQueryString();
        }

        return Inertia::render('Jobs/Index', [
            'jobs'    => $jobs,
            'filters' => $request->only([
                'search', 'category', 'location', 'jobType', 'experience',
                'remoteOnly', 'sort', 'date', 'workPreference', 'sector',
                'department', 'education', 'language',
            ]),
        ]);
    }

    /**
     * GET /api/jobs  — JSON API (mobil/harici)
     */
    public function apiIndex(Request $request): JsonResponse
    {
        $query = Job::with('employer:id,username,email')
            ->active()
            ->latest();

        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(fn ($q2) =>
                $q2->where('title',    'ilike', "%{$q}%")
                   ->orWhere('company', 'ilike', "%{$q}%")
                   ->orWhere('location', 'ilike', "%{$q}%")
            );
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
     * GET /api/jobs/my  — employer'ın kendi ilanları (API)
     */
    public function myJobs(Request $request): JsonResponse
    {
        $this->authorizeEmployer($request);

        $jobs = $request->user()
            ->jobListings()
            ->withCount([
                'resumes as applications_count',
                'resumes as ai_match_count' => fn ($q) => $q
                    ->whereNotNull('analysis_data->match'),
                'videoInterviews as interviews_count',
            ])
            ->latest()
            ->paginate(15);

        return response()->json($jobs);
    }

    /**
     * GET /api/jobs/{job}/applicants
     */
    public function applicants(Request $request, Job $job, \App\Services\AIService $aiService): JsonResponse
    {
        $this->authorize('viewApplicants', $job);

        $paginator = $job->resumes()
            ->with('user:id,username,email,title,location,is_open_to_work')
            ->latest()
            ->paginate(20);

        foreach ($paginator->items() as $resume) {
            if ($resume->analysis_data && ! isset($resume->analysis_data['match'])) {
                $cvAnalysis = $resume->analysis_data['analysis'] ?? $resume->analysis_data;
                $match = $aiService->calculateSimilarity($cvAnalysis, $job->job_description ?? '');
                if ($match && ! isset($match['error'])) {
                    $newData              = $resume->analysis_data;
                    $newData['match']     = $match;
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