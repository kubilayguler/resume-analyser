<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NotificationController extends Controller
{
    /**
     * GET /notifications — List all notifications for the user.
     */
    public function index(Request $request): Response
    {
        $notifications = $request->user()
            ->notifications()
            ->latest()
            ->take(50)
            ->get()
            ->map(fn ($n) => [
                'id'         => $n->id,
                'data'       => $n->data,
                'read_at'    => $n->read_at,
                'created_at' => $n->created_at,
            ]);

        $request->user()->unreadNotifications()->update(['read_at' => now()]);

        return Inertia::render('Notifications/Index', ['notifications' => $notifications]);
    }

    /**
     * POST /notifications/read-all — Mark all notifications as read.
     */
    public function readAll(Request $request): \Illuminate\Http\RedirectResponse
    {
        $request->user()->unreadNotifications()->update(['read_at' => now()]);
        return back();
    }
}
