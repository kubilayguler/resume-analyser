<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Job;
use App\Models\Resume;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class WelcomeController extends Controller
{
    public function index(Request $request): Response|\Illuminate\Http\RedirectResponse
    {
        if ($request->user()) {
            return redirect('/dashboard');
        }

        return Inertia::render('Welcome', [
            'stats' => [
                'activeJobs'   => Job::active()->count(),
                'totalUsers'   => User::count(),
                'analyzedCVs'  => Resume::where('is_analyzed', true)->count(),
            ],
        ]);
    }
}
