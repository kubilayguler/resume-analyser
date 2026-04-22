<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Assessment;
use App\Models\AssessmentAssignment;
use App\Models\AssessmentSubmission;
use App\Notifications\AssignmentNotification;
use App\Models\Job;
use App\Services\AIService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentController extends Controller
{
    public function __construct(private AIService $ai) {}

    /**
     * GET /assessments — Employer: list all assessments they created.
     */
    public function index(Request $request): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless($user->isEmployer(), 403);

        $assessments = Assessment::with(['job:id,title', 'submissions'])
            ->where('created_by', $user->id)
            ->latest()
            ->get()
            ->map(fn ($a) => array_merge($a->toArray(), [
                'submissions_count' => $a->submissions->count(),
                'questions_count'   => $a->questions()->count(),
            ]));

        return Inertia::render('Assessments/Index', ['assessments' => $assessments]);
    }

    /**
     * GET /assessments/create — Employer: form to create a new assessment.
     */
    public function create(Request $request): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless($user->isEmployer(), 403);

        $jobs = $user->jobListings()->active()->get(['id', 'title']);

        return Inertia::render('Assessments/Create', ['jobs' => $jobs]);
    }

    /**
     * POST /assessments — Store a new assessment with its questions.
     */
    public function store(Request $request): \Illuminate\Http\RedirectResponse
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless($user->isEmployer(), 403);

        // Decode JSON-encoded questions sent from the Inertia frontend
        if ($request->has('questions') && is_string($request->input('questions'))) {
            $decoded = json_decode($request->input('questions'), true);
            $request->merge(['questions' => is_array($decoded) ? $decoded : []]);
        }

        $validated = $request->validate([
            'title'                         => 'required|string|max:255',
            'description'                   => 'nullable|string',
            'job_id'                        => 'nullable|integer|exists:job_listings,id',
            'time_limit_minutes'            => 'required|integer|min:5|max:180',
            'questions'                     => 'required|array|min:1',
            'questions.*.question_text'     => 'required|string',
            'questions.*.question_type'     => 'required|in:multiple_choice,open_text',
            'questions.*.options'           => 'nullable|array',
            'questions.*.correct_answer'    => 'nullable|string|max:255',
        ]);

        // Verify job ownership
        if (!empty($validated['job_id'])) {
            $job = Job::findOrFail($validated['job_id']);
            abort_unless($job->user_id === $user->id, 403);
        }

        $assessment = Assessment::create([
            'created_by'         => $user->id,
            'job_id'             => $validated['job_id'] ?? null,
            'title'              => $validated['title'],
            'description'        => $validated['description'] ?? null,
            'time_limit_minutes' => $validated['time_limit_minutes'],
        ]);

        foreach ($validated['questions'] as $index => $q) {
            $assessment->questions()->create([
                'question_text'  => $q['question_text'],
                'question_type'  => $q['question_type'],
                'options'        => $q['options'] ?? null,
                'correct_answer' => $q['correct_answer'] ?? null,
                'order'          => $index,
            ]);
        }

        return redirect("/assessments/{$assessment->id}")->with('success', 'Assessment created successfully!');
    }

    /**
     * GET /assessments/{assessment} — Employer: detail view.
     */
    public function show(Request $request, Assessment $assessment): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless($user->isEmployer() && $assessment->created_by === $user->id, 403);

        $assessment->load(['job:id,title,company', 'questions']);

        $assessment->setRelation('submissions',
            $assessment->submissions()
                ->with('user:id,username,email')
                ->orderByDesc('submitted_at')
                ->get()
        );

        return Inertia::render('Assessments/Show', [
            'assessment' => $assessment,
        ]);
    }

    /**
     * DELETE /assessments/{assessment}
     */
    public function destroy(Request $request, Assessment $assessment): \Illuminate\Http\RedirectResponse
    {
        abort_unless($assessment->created_by === $request->user()->id, 403);
        $assessment->delete();
        return redirect('/assessments')->with('success', 'Assessment deleted.');
    }

    /**
     * POST /assessments/generate-questions — AI generates questions for the employer's job.
     */
    public function generateQuestions(Request $request): \Illuminate\Http\JsonResponse
    {
        abort_unless($request->user()->isEmployer(), 403);

        $request->validate([
            'topic' => 'required|string|max:500',
            'count' => 'integer|min:1|max:20',
        ]);

        $result = $this->ai->generateQuestions(
            $request->string('topic'),
            $request->string('topic'),   // use topic for both title and description
            $request->integer('count', 5),
        );

        if ($result['error']) {
            return response()->json(['error' => $result['error']], 502);
        }

        return response()->json(['questions' => $result['questions']]);
    }

    /**
     * POST /assessments/{assessment}/assign — Employer assigns a candidate.
     */
    public function assign(Request $request, Assessment $assessment): \Illuminate\Http\RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->isEmployer() && $assessment->created_by === $user->id, 403);

        $request->validate(['user_id' => 'required|integer|exists:users,id']);

        AssessmentAssignment::firstOrCreate(
            ['assessment_id' => $assessment->id, 'user_id' => $request->integer('user_id')],
            ['assigned_by'   => $user->id]
        );

        // Notify the candidate
        $candidate = \App\Models\User::find($request->integer('user_id'));
        $candidate?->notify(new AssignmentNotification('assessment', $assessment->title, $assessment->id));

        return back()->with('success', 'Candidate assigned to assessment.');
    }

    // ── Candidate endpoints ─────────────────────────────────────────────────

    /**
     * GET /assessments/{assessment}/take — Candidate: start the test.
     */
    public function take(Request $request, Assessment $assessment): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless(!$user->isEmployer(), 403);
        abort_unless($assessment->is_active, 404);

        // If any assignments exist, only assigned candidates may take this assessment
        $hasAssignments = AssessmentAssignment::where('assessment_id', $assessment->id)->exists();
        if ($hasAssignments) {
            $isAssigned = AssessmentAssignment::where('assessment_id', $assessment->id)
                ->where('user_id', $user->id)
                ->exists();
            abort_unless($isAssigned, 403);
        }

        // Check if already submitted
        $existing = AssessmentSubmission::where('assessment_id', $assessment->id)
            ->where('user_id', $user->id)
            ->whereNotNull('submitted_at')
            ->first();

        $assessment->load('questions');

        // Strip correct_answer before sending to client
        $questions = $assessment->questions->map(fn ($q) => [
            'id'            => $q->id,
            'question_text' => $q->question_text,
            'question_type' => $q->question_type,
            'options'       => $q->options,
            'order'         => $q->order,
        ]);

        return Inertia::render('Assessments/Take', [
            'assessment' => array_merge($assessment->only(['id', 'title', 'description', 'time_limit_minutes']), [
                'questions' => $questions,
            ]),
            'alreadySubmitted' => (bool) $existing,
            'existingScore'    => $existing?->score,
        ]);
    }

    /**
     * POST /assessments/{assessment}/submit — Candidate: submit answers.
     */
    public function submit(Request $request, Assessment $assessment): \Illuminate\Http\RedirectResponse
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless(!$user->isEmployer(), 403);
        abort_unless($assessment->is_active, 404);

        $request->validate([
            'answers'   => 'required|array',
            'answers.*' => 'nullable|string',
        ]);

        // Auto-grade multiple choice
        $questions    = $assessment->questions;
        $totalMC      = $questions->where('question_type', 'multiple_choice')->count();
        $correctCount = 0;

        foreach ($questions->where('question_type', 'multiple_choice') as $q) {
            $answer = $request->input("answers.{$q->id}");
            if ($answer !== null && $answer === $q->correct_answer) {
                $correctCount++;
            }
        }

        $score = $totalMC > 0 ? (int) round(($correctCount / $totalMC) * 100) : null;

        AssessmentSubmission::updateOrCreate(
            ['assessment_id' => $assessment->id, 'user_id' => $user->id],
            [
                'started_at'   => now()->subMinutes($assessment->time_limit_minutes),
                'submitted_at' => now(),
                'score'        => $score,
                'answers'      => $request->answers,
            ]
        );

        return redirect("/assessments/{$assessment->id}/result")->with('success', 'Assessment submitted!');
    }

    /**
     * GET /assessments/{assessment}/result — Candidate: see their result.
     */
    public function result(Request $request, Assessment $assessment): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless(!$user->isEmployer(), 403);

        $submission = AssessmentSubmission::where('assessment_id', $assessment->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        return Inertia::render('Assessments/Result', [
            'assessment' => $assessment->load('questions'),
            'submission' => $submission,
        ]);
    }
}
