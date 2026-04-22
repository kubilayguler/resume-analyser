<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ApplicantController extends Controller
{
    /**
     * GET /applicant/applications — Candidate's submitted applications.
     */
    public function applications(Request $request): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless(!$user->isEmployer(), 403);

        $applications = $user->resumes()
            ->whereNotNull('job_id')
            ->with('job:id,title,company,location,is_active,created_at')
            ->select(['id', 'job_id', 'original_filename', 'category', 'is_analyzed', 'applicant_status', 'created_at'])
            ->latest()
            ->get();

        $assessmentAssignments = \App\Models\AssessmentAssignment::where('user_id', $user->id)
            ->with('assessment')
            ->latest()
            ->get()
            ->map(function ($assignment) use ($user) {
                $hasSubmitted = \App\Models\AssessmentSubmission::where('assessment_id', $assignment->assessment_id)
                    ->where('user_id', $user->id)
                    ->exists();
                $assignment->status = $hasSubmitted ? 'completed' : 'pending';
                return $assignment;
            });

        $interviewAssignments = \App\Models\InterviewAssignment::where('user_id', $user->id)
            ->with('interview.job')
            ->latest()
            ->get()
            ->map(function ($assignment) use ($user) {
                $hasResponded = \App\Models\InterviewResponse::where('user_id', $user->id)
                    ->whereHas('question', function($query) use ($assignment) {
                        $query->where('video_interview_id', $assignment->video_interview_id);
                    })->exists();

                $assignment->status = $hasResponded ? 'completed' : 'pending';
                return $assignment;
            });

        return Inertia::render('Applicant/Applications', [
            'applications' => $applications,
            'assessmentAssignments' => $assessmentAssignments,
            'interviewAssignments' => $interviewAssignments,
        ]);
    }
}
