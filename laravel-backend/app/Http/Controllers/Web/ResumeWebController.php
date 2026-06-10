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
            'is_general' => 'boolean',
        ]);

        /** @var \App\Models\User $user */
        $user = $request->user();
        $file = $request->file('resume');

        $path = $file->store("resumes/{$user->id}", 'private');

        $resume = $user->resumes()->create([
            'job_id'            => null,
            'original_filename' => $file->getClientOriginalName(),
            'file_path'         => $path,
            'mime_type'         => $file->getMimeType(),
            'file_size'         => $file->getSize(),
            'resume_text'       => '',       // extracted lazily during analysis
            'is_general'        => $request->boolean('is_general', true),
            'is_analyzed'       => false,
        ]);

        return redirect('/resumes')->with('success', 'CV uploaded successfully!');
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

        return redirect('/resumes')->with('success', 'CV deleted.');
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
     * PATCH /resumes/{resume}/status — Update applicant status (employer only).
     */
    public function updateStatus(Request $request, Resume $resume): \Illuminate\Http\RedirectResponse
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless($user->isEmployer(), 403);
        abort_unless($resume->job && $resume->job->user_id === $user->id, 403);

        $request->validate([
            'status' => 'required|in:applied,reviewing,shortlisted,rejected,interview,assessment',
        ]);

        $resume->update(['applicant_status' => $request->status]);

        // Send notification to the applicant
        $resume->user->notifications()->create([
            'id' => \Illuminate\Support\Str::uuid(),
            'type' => 'App\Notifications\ApplicationStatusUpdated',
            'data' => [
                'message' => "Your application status for '{$resume->job->title}' has been updated to: " . ucfirst($request->status),
                'job_id' => $resume->job->id,
                'status' => $request->status,
            ],
            'read_at' => null,
        ]);

        return back();
    }

    /**
     * POST /resumes/{resume}/analyze — Trigger AI analysis.
     */
    public function analyze(Request $request, Resume $resume): RedirectResponse
    {
        abort_unless($resume->user_id === $request->user()->id, 403);

        // Increase PHP execution time limit for long-running AI requests
        set_time_limit(300);

        $filePath = $resume->file_path;

        try {
            $result = $this->ai->analyzeResume($filePath, $resume->original_filename);

            if (!empty($result['error'])) {
                return back()->with('error', 'AI analysis failed: ' . $result['error']);
            }
            
            if (isset($result['analysis']['error'])) {
                return back()->with('error', 'AI analysis failed: ' . $result['analysis']['error']);
            }

            $analysisData = $result['analysis'] ?? [];
            if (isset($result['match'])) {
                $analysisData['match'] = $result['match'];
            }

            $resume->update([
                'category'      => $result['category'] ?? $resume->category,
                'summary'       => $result['summary'] ?? null,
                'analysis_data' => $analysisData,
                'is_analyzed'   => true,
                'embedding'     => isset($result['embedding']) ? json_encode($result['embedding']) : null,
            ]);

            // Handle skills
            $skillNames = $analysisData['skills'] ?? [];
            if (!empty($skillNames) && is_array($skillNames)) {
                $skillIds = [];
                foreach ($skillNames as $name) {
                    $name = trim($name);
                    if ($name) {
                        $skill = \App\Models\Skill::firstOrCreate(['name' => $name]);
                        $skillIds[] = $skill->id;
                    }
                }
                if (!empty($skillIds)) {
                    $resume->skills()->sync($skillIds);
                    // Also auto-add these skills to the user's profile
                    $user = $request->user();
                    $user->skills()->syncWithoutDetaching($skillIds);
                }
            }

            // Auto-fill empty user profile fields from CV contact_info
            $user    = $request->user();
            $contact = $analysisData['contact_info'] ?? [];
            $fill    = array_filter([
                'location' => empty($user->location) ? ($contact['location'] ?? null) : null,
                'phone'    => empty($user->phone)    ? ($contact['phone'] ?? null)    : null,
            ]);
            if (!empty($fill)) {
                $user->fill($fill)->save();
            }

            $successMsg = 'CV analysis complete!' . (!empty($fill) ? ' Profile updated with contact info.' : '');

            return redirect("/resumes/{$resume->id}")->with('success', $successMsg);
        } catch (\Throwable $e) {
            return back()->with('error', 'AI service is currently unavailable. Please try again.');
        }
    }

    /**
     * POST /resumes/{resume}/auto-fill
     * Asynchronously auto-fill user profile fields based on the analyzed CV data.
     */
    public function autoFillProfile(Request $request, Resume $resume)
    {
        abort_unless($resume->user_id === $request->user()->id, 403);
        abort_unless($resume->is_analyzed && $resume->analysis_data, 400, "CV needs to be analyzed first.");

        $user = $request->user();
        $analysisData = $resume->analysis_data;
        $contact = $analysisData['contact_info'] ?? [];
        
        $fill = array_filter([
            'location' => empty($user->location) ? ($contact['location'] ?? null) : null,
            'phone'    => empty($user->phone)    ? ($contact['phone'] ?? null)    : null,
            'title'    => empty($user->title)    ? ($analysisData['category'] ?? null) : null,
            'bio'      => empty($user->bio)      ? ($resume->summary ?? null) : null,
        ]);
        
        if (!empty($fill)) {
            $user->fill($fill)->save();
        }
        
        // Also ensure skills are mapped
        $skillsData = $analysisData['skills'] ?? [];
        if (!empty($skillsData) && is_array($skillsData)) {
            $skillIds = [];
            foreach ($skillsData as $skillName) {
                $skillName = trim($skillName);
                if ($skillName) {
                    $skill = \App\Models\Skill::firstOrCreate(['name' => $skillName]);
                    $skillIds[] = $skill->id;
                }
            }
            if (!empty($skillIds)) {
                $user->skills()->syncWithoutDetaching($skillIds);
            }
            $user->load('skills');
        }

        // Set this resume as the profile CV
        $user->resumes()->update(['is_profile' => false]);
        $resume->update(['is_profile' => true]);

        return response()->json([
            'message' => 'Profile updated successfully from CV.',
            'updated_fields' => array_keys($fill),
            'user' => current($user->toArray())
        ]);
    }
}

