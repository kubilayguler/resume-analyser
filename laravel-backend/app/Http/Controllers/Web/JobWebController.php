<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\Resume;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JobWebController extends Controller
{
    /**
     * GET /jobs — public job listing (or employer's own jobs).
     */
    public function index(Request $request): Response
    {
        $user      = $request->user();
        $isEmployer = $user && $user->isEmployer();

        $query = $isEmployer
            ? $user->jobListings()->withCount('resumes')->latest()
            : Job::active()->with('employer:id,username,email')->latest();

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

        if (!$isEmployer && $user) {
            $query->withExists(['resumes as has_applied' => function ($q) use ($user) {
                $q->where('user_id', $user->id);
            }]);
        }

        return Inertia::render('Jobs/Index', [
            'jobs'    => $query->paginate(10),
            'filters' => $request->only('search', 'category'),
        ]);
    }

    /**
     * GET /jobs/create — employer only.
     */
    public function create(): Response
    {
        return Inertia::render('Jobs/Create');
    }

    /**
     * POST /jobs — employer only.
     */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'title'           => 'required|string|max:120',
            'company'         => 'required|string|max:120',
            'location'        => 'required|string|max:120',
            'job_description' => 'required|string',
            'requirements'    => 'nullable|string',
            'salary_min'      => 'nullable|integer|min:0',
            'salary_max'      => 'nullable|integer|min:0',
            'category'        => 'nullable|string|max:100',
            'is_active'       => 'boolean',
        ]);

        /** @var \App\Models\User $user */
        $user = $request->user();
        $job  = $user->jobListings()->create($data);

        return redirect("/jobs/{$job->id}")->with('success', 'Listing created successfully!');
    }

    /**
     * GET /jobs/{job} — job detail.
     */
    public function show(Request $request, Job $job, \App\Services\AIService $aiService): Response
    {
        $user       = $request->user();
        $isEmployer = $user && $user->isEmployer();
        $isOwner    = $isEmployer && $job->user_id === $user->id;

        $applicants = $isOwner
            ? $job->resumes()->with('user:id,username,email')->latest()->get()
            : collect();

        // Compute similarity match if missing (for employer only)
        if ($isOwner) {
            foreach ($applicants as $resume) {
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
            
            // Sort applicants desc by match percentage
            $applicants = $applicants->sortByDesc(function ($resume) {
                return $resume->analysis_data['match']['match_percentage'] 
                    ?? $resume->analysis_data['match']['overall_score'] 
                    ?? 0;
            })->values();
        }

        $userResumes = (!$isEmployer && $user)
            ? $user->resumes()->get()
            : collect();

        $hasApplied = (!$isEmployer && $user)
            ? $job->resumes()->where('user_id', $user->id)->exists()
            : false;

        return Inertia::render('Jobs/Show', [
            'job'         => $job->load('employer:id,username,email'),
            'applicants'  => $applicants,
            'userResumes' => $userResumes,
            'hasApplied'  => $hasApplied,
        ]);
    }

    /**
     * GET /jobs/{job}/edit — employer/owner only.
     */
    public function edit(Job $job): Response
    {
        return Inertia::render('Jobs/Edit', ['job' => $job]);
    }

    /**
     * PUT /jobs/{job} — employer/owner only.
     */
    public function update(Request $request, Job $job): RedirectResponse
    {
        $this->authorize('update', $job);

        $data = $request->validate([
            'title'           => 'required|string|max:120',
            'company'         => 'required|string|max:120',
            'location'        => 'required|string|max:120',
            'job_description' => 'required|string',
            'requirements'    => 'nullable|string',
            'salary_min'      => 'nullable|integer|min:0',
            'salary_max'      => 'nullable|integer|min:0',
            'category'        => 'nullable|string|max:100',
            'is_active'       => 'boolean',
        ]);

        $job->update($data);

        return redirect("/jobs/{$job->id}")->with('success', 'Listing updated successfully!');
    }

    /**
     * DELETE /jobs/{job} — employer/owner only.
     */
    public function destroy(Request $request, Job $job): RedirectResponse
    {
        $this->authorize('delete', $job);
        $job->delete();

        return redirect('/jobs')->with('success', 'Listing deleted.');
    }

    /**
     * PATCH /jobs/{job}/toggle — toggle active status.
     */
    public function toggle(Request $request, Job $job): RedirectResponse
    {
        $this->authorize('update', $job);
        $job->update(['is_active' => ! $job->is_active]);

        return back()->with('success', $job->is_active ? 'Listing activated.' : 'Listing deactivated.');
    }

    /**
     * POST /jobs/{job}/apply — job seeker applies with a resume.
     */
    public function apply(Request $request, Job $job): RedirectResponse
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        $data = $request->validate([
            'resume_id' => 'required|integer|exists:resumes,id',
        ]);

        // Check owns the resume
        $resume = $user->resumes()->findOrFail($data['resume_id']);

        // Attach to job (update job_id on resume)
        $resume->update(['job_id' => $job->id, 'is_general' => false]);

        return back()->with('success', 'Your application has been submitted!');
    }

    /**
     * DELETE /jobs/{job}/withdraw — job seeker withdraws their application.
     */
    public function withdraw(Request $request, Job $job): RedirectResponse
    {
        $user = $request->user();
        
        $resume = $user->resumes()->where('job_id', $job->id)->first();
        if ($resume) {
            $resume->update(['job_id' => null, 'is_general' => true]);
            return back()->with('success', 'Your application has been withdrawn.');
        }

        return back()->with('error', 'No active application found.');
    }
}
