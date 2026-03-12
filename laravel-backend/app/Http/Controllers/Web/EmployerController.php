<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployerController extends Controller
{
    /**
     * GET /employer/applicants — All applicants across all employer's jobs.
     */
    public function applicants(Request $request): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        abort_unless($user->isEmployer(), 403);

        $jobs = $user->jobListings()
            ->with(['resumes' => fn ($q) => $q->with('user:id,username,email')->latest()])
            ->latest()
            ->get();

        return Inertia::render('Employer/Applicants', ['jobs' => $jobs]);
    }
}
