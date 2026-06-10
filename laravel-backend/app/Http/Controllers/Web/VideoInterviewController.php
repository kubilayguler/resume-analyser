<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\InterviewAssignment;
use App\Models\InterviewResponse;
use App\Models\VideoInterview;
use App\Notifications\AssignmentNotification;
use App\Models\Job;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VideoInterviewController extends Controller
{
    /**
     * GET /interviews — Employer: list their video interviews.
     */
    public function index(Request $request): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless($user->isEmployer(), 403);

        $interviews = VideoInterview::with('job:id,title')
            ->withCount('questions')
            ->where('created_by', $user->id)
            ->latest()
            ->get();

        return Inertia::render('Interviews/Index', ['interviews' => $interviews]);
    }

    /**
     * GET /interviews/create
     */
    public function create(Request $request): Response
    {
        abort_unless($request->user()->isEmployer(), 403);
        $jobs = $request->user()->jobListings()->active()->get(['id', 'title']);
        return Inertia::render('Interviews/Create', ['jobs' => $jobs]);
    }

    /**
     * POST /interviews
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
            'title'                    => 'required|string|max:255',
            'description'              => 'nullable|string',
            'job_id'                   => 'nullable|integer|exists:job_listings,id',
            'questions'                => 'required|array|min:1',
            'questions.*.question_text' => 'required|string',
            'questions.*.time_limit_seconds' => 'integer|min:10|max:600',
        ]);

        if (!empty($validated['job_id'])) {
            $job = Job::findOrFail($validated['job_id']);
            abort_unless($job->user_id === $user->id, 403);
        }

        $interview = VideoInterview::create([
            'created_by'  => $user->id,
            'job_id'      => $validated['job_id'] ?? null,
            'title'       => $validated['title'],
            'description' => $validated['description'] ?? null,
        ]);

        foreach ($validated['questions'] as $index => $q) {
            $interview->questions()->create([
                'question_text'      => $q['question_text'],
                'order'              => $index,
                'time_limit_seconds' => $q['time_limit_seconds'] ?? 120,
            ]);
        }

        return redirect("/interviews/{$interview->id}")->with('success', 'Video interview created!');
    }

    /**
     * GET /interviews/{interview} — Employer: view interview + all responses.
     */
    public function show(Request $request, VideoInterview $interview): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless($user->isEmployer() && $interview->created_by === $user->id, 403);

        $interview->load(['questions.responses.user:id,username,email', 'job:id,title']);

        return Inertia::render('Interviews/Show', ['interview' => $interview]);
    }

    /**
     * DELETE /interviews/{interview}
     */
    public function destroy(Request $request, VideoInterview $interview): \Illuminate\Http\RedirectResponse
    {
        abort_unless($interview->created_by === $request->user()->id, 403);
        $interview->delete();
        return redirect('/interviews')->with('success', 'Interview deleted.');
    }

    /**
     * POST /interviews/{interview}/assign — Employer assigns a candidate.
     */
    public function assign(Request $request, VideoInterview $interview): \Illuminate\Http\RedirectResponse
    {
        $user = $request->user();
        abort_unless($user->isEmployer() && $interview->created_by === $user->id, 403);

        $request->validate(['user_id' => 'required|integer|exists:users,id']);

        InterviewAssignment::firstOrCreate(
            ['video_interview_id' => $interview->id, 'user_id' => $request->integer('user_id')],
            ['assigned_by'        => $user->id]
        );

        // Notify the candidate
        $candidate = \App\Models\User::find($request->integer('user_id'));
        $candidate?->notify(new AssignmentNotification('interview', $interview->title, $interview->id));

        return back()->with('success', 'Candidate assigned to interview.');
    }

    // ── Candidate endpoints ─────────────────────────────────────────────────

    /**
     * GET /interviews/{interview}/take — Candidate: take the interview.
     */
    public function take(Request $request, VideoInterview $interview): Response
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless(!$user->isEmployer(), 403);
        abort_unless($interview->is_active, 404);

        // If any assignments exist, only assigned candidates may take this interview
        $hasAssignments = InterviewAssignment::where('video_interview_id', $interview->id)->exists();
        if ($hasAssignments) {
            $isAssigned = InterviewAssignment::where('video_interview_id', $interview->id)
                ->where('user_id', $user->id)
                ->exists();
            abort_unless($isAssigned, 403);
        }

        $interview->load('questions');

        // Which questions has the user already answered?
        $answeredIds = InterviewResponse::where('user_id', $user->id)
            ->whereIn('interview_question_id', $interview->questions->pluck('id'))
            ->whereNotNull('submitted_at')
            ->pluck('interview_question_id')
            ->toArray();

        return Inertia::render('Interviews/Take', [
            'interview'           => $interview,
            'questions'           => $interview->questions,
            'answeredQuestionIds' => $answeredIds,
        ]);
    }

    /**
     * POST /interviews/questions/{question}/respond — Upload video response for one question.
     */
    public function respond(Request $request, \App\Models\InterviewQuestion $question)
    {
        /** @var \App\Models\User $user */
        $user = $request->user();
        abort_unless(!$user->isEmployer(), 403);

        $request->validate([
            'video'        => 'required|file|mimes:webm,mp4|max:51200',  // 50 MB
            'duration'     => 'nullable|integer|min:1|max:600',
            'is_recording' => 'required|accepted',
            'checksum'     => 'required|string|size:64',
        ]);

        $file = $request->file('video');
        $fileHash = hash_file('sha256', $file->getRealPath());

        if ($fileHash !== $request->input('checksum')) {
            return response()->json([
                'message' => 'Video bütünlüğü doğrulanamadı (Checksum mismatch). Lütfen tekrar deneyin.'
            ], 400);
        }

        $path = $file->store(
            "interview_responses/{$user->id}",
            'private'
        );

        $record = InterviewResponse::updateOrCreate(
            ['interview_question_id' => $question->id, 'user_id' => $user->id],
            [
                'video_path'       => $path,
                'duration_seconds' => $request->integer('duration'),
                'submitted_at'     => now(),
            ]
        );

        return back()->with('success', 'Your session response has been saved successfully!');
    }

    /**
     * GET /interviews/questions/{question}/response/{user} — Employer streams a video response.
     */
    public function streamResponse(Request $request, \App\Models\InterviewQuestion $question, \App\Models\User $user): mixed
    {
        /** @var \App\Models\User $viewer */
        $viewer = $request->user();
        abort_unless($viewer->isEmployer() && $question->videoInterview->created_by === $viewer->id, 403);

        $response = InterviewResponse::where('interview_question_id', $question->id)
            ->where('user_id', $user->id)
            ->firstOrFail();

        return Storage::disk('private')->download($response->video_path, 'response.webm');
    }
}
