<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\Resume;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        if ($user->isEmployer()) {
            $myJobs = $user->jobListings()->withCount(['resumes', 'resumes as analyzed_resumes_count' => fn($q) => $q->where('is_analyzed', true)])->latest()->get();

            $stats = [
                'totalJobs'           => $myJobs->count(),
                'activeJobs'          => $myJobs->where('is_active', true)->count(),
                'totalApplicants'     => $myJobs->sum('resumes_count'),
                'analyzedApplicants'  => $myJobs->sum('analyzed_resumes_count'),
            ];

            return Inertia::render('Dashboard/Index', [
                'stats'         => $stats,
                'recentJobs'    => $myJobs->take(5)->values(),
                'recentResumes' => [],
            ]);
        }

        // Job Seeker
        $resumes     = $user->resumes()->latest()->get();
        $recentJobs  = Job::active()->with('employer:id,username,email')->latest()->take(5)->get();

        $stats = [
            'totalResumes'    => $resumes->count(),
            'analyzedResumes' => $resumes->where('is_analyzed', true)->count(),
            'pendingResumes'  => $resumes->where('is_analyzed', false)->count(),
        ];

        return Inertia::render('Dashboard/Index', [
            'stats'         => $stats,
            'recentJobs'    => $recentJobs,
            'recentResumes' => $resumes->take(5)->values(),
        ]);
    }
}
