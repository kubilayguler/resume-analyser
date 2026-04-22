<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Assessment;
use App\Models\VideoInterview;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployerController extends Controller
{
    /**
     * GET /employer/applicants — All applicants across all employer's jobs.
     */
    public function applicants(Request $request, \App\Services\AIService $aiService): Response|\Illuminate\Http\JsonResponse
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        abort_unless($user->isEmployer(), 403);

        $search = $request->get('search', '');
        $jobId  = $request->get('job_id');

        $hideEmpty = $request->boolean('hide_empty', false);

        $jobs = $user->jobListings()
            ->when($jobId, fn ($q) => $q->where('id', $jobId))
            ->withCount(['resumes' => function ($q) use ($search) {
                // Count only resumes matching the search if any
                $q->when($search, fn ($rq) => $rq->whereHas('user', fn ($uq) => $uq->where('username', 'like', "%{$search}%"))
                    ->orWhere('original_filename', 'like', "%{$search}%"));
            }])
            // We can't use alias in having in Postgres easily without group by.
            // Better to use has() for hideEmpty
            ->when($hideEmpty, fn ($q) => $q->whereHas('resumes', function ($rq) use ($search) {
                $rq->when($search, fn ($rrq) => $rrq->whereHas('user', fn ($uq) => $uq->where('username', 'like', "%{$search}%"))
                    ->orWhere('original_filename', 'like', "%{$search}%"));
            }))
            ->with(['resumes' => function ($q) use ($search) {
                $q->with('user:id,username,email')
                    ->select(['id', 'user_id', 'job_id', 'original_filename', 'category', 'summary', 'is_analyzed', 'applicant_status', 'analysis_data', 'created_at'])
                    ->when($search, fn ($rq) => $rq->whereHas('user', fn ($uq) => $uq->where('username', 'like', "%{$search}%"))
                        ->orWhere('original_filename', 'like', "%{$search}%"))
                    ->latest();
            }])
            ->orderByRaw('(SELECT count(*) FROM resumes WHERE resumes.job_id = job_listings.id) = 0 ASC')
            ->latest('id')
            ->paginate(5)
            ->withQueryString();

        // Fetch all of user's active jobs to populate the filter dropdown
        $jobOptions = $user->jobListings()->where('is_active', true)->select(['id', 'title'])->get();

        // Compute similarity match if missing (only for current page jobs)
        foreach ($jobs->items() as $job) {
            foreach ($job->resumes as $resume) {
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
        }

        // Load employer's assessments and interviews for the assign modal
        $assessments = Assessment::where('created_by', $user->id)
            ->where('is_active', true)
            ->get(['id', 'title']);

        $interviews = VideoInterview::where('created_by', $user->id)
            ->where('is_active', true)
            ->get(['id', 'title']);

        if ($request->has('_fetch')) {
            return response()->json([
                'jobs' => $jobs
            ]);
        }

        return Inertia::render('Employer/Applicants', [
            'jobs'        => $jobs,
            'jobOptions'  => $jobOptions,
            'filters'     => ['search' => $search, 'job_id' => $jobId, 'hide_empty' => $hideEmpty],
            'assessments' => $assessments,
            'interviews'  => $interviews,
            'allJobs'     => $jobOptions, // Pass allJobs with the generic name used in React
        ]);
    }

    /**
     * GET /employer/candidates — Discovery: candidates who are open to work.
     */
    public function candidates(Request $request, \App\Services\AIService $aiService): \Inertia\Response
    {
        abort_unless($request->user()->isEmployer(), 403);

        $search   = $request->get('search', '');
        $category = $request->get('category', '');

        $query = \App\Models\User::where('role', \App\Models\User::ROLE_JOB_SEEKER)
            ->where('is_open_to_work', true)
            ->select(['id', 'username', 'title', 'bio', 'location', 'linkedin_url', 'created_at'])
            ->withCount(['resumes as analyzed_cv_count' => fn ($q) => $q->where('is_analyzed', true)])
            ->when($category, fn ($q) => $q->whereHas('resumes', fn ($rq) => $rq->where('category', $category)->where('is_analyzed', true)));

        if ($search) {
            $searchEmbedding = $aiService->embedJob($search);
            if ($searchEmbedding) {
                // Fetch all and find match using memory (cosine similarity)
                $candidates = $query->with('resumes')->get();
                
                $candidates = $candidates->map(function ($c) use ($searchEmbedding) {
                    $maxScore = 0;
                    foreach ($c->resumes as $resume) {
                        $emb = is_string($resume->embedding) ? json_decode($resume->embedding, true) : $resume->embedding;
                        if (is_array($emb) && count($emb) === count($searchEmbedding)) {
                            $dot = 0; $n1 = 0; $n2 = 0;
                            foreach ($emb as $i => $v) {
                                $dot += $v * $searchEmbedding[$i];
                                $n1 += $v * $v;
                                $n2 += $searchEmbedding[$i] * $searchEmbedding[$i];
                            }
                            if ($n1 > 0 && $n2 > 0) {
                                $score = $dot / (sqrt($n1) * sqrt($n2));
                                if ($score > $maxScore) $maxScore = $score;
                            }
                        }
                    }
                    $c->match_score = round($maxScore * 100);
                    return $c;
                })->filter(fn($c) => $c->match_score > 30)
                  ->sortByDesc('match_score')
                  ->values();

                $page = \Illuminate\Pagination\Paginator::resolveCurrentPage() ?: 1;
                $perPage = 20;
                $paginated = new \Illuminate\Pagination\LengthAwarePaginator(
                    $candidates->forPage($page, $perPage),
                    $candidates->count(),
                    $perPage,
                    $page,
                    ['path' => \Illuminate\Pagination\Paginator::resolveCurrentPath()]
                );
                
                return Inertia::render('Employer/Candidates', [
                    'candidates' => $paginated,
                    'filters'    => ['search' => $search, 'category' => $category],
                ]);
            } else {
                $query = $query->where(function ($q2) use ($search) {    
                    $q2->where('username', 'ilike', "%{$search}%")
                       ->orWhere('title', 'ilike', "%{$search}%")
                       ->orWhere('location', 'ilike', "%{$search}%");
                });
            }
        }

        return Inertia::render('Employer/Candidates', [
            'candidates' => $query->orderByDesc('analyzed_cv_count')->paginate(20),
            'filters'    => ['search' => $search, 'category' => $category],        
        ]);
    }
}
