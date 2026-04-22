<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * Inertia root view (resources/views/app.blade.php).
     */
    protected $rootView = 'app';

    /**
     * Versiyon — assets değişince sayfa otomatik yenilenir.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Every Inertia response gets these shared props.
     */
    public function share(Request $request): array
    {
        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $request->user() ? [
                    'id'              => $request->user()->id,
                    'username'        => $request->user()->username,
                    'email'           => $request->user()->email,
                    'role'            => $request->user()->role,
                    'title'           => $request->user()->title,
                    'bio'             => $request->user()->bio,
                    'location'        => $request->user()->location,
                    'phone'           => $request->user()->phone,
                    'linkedin_url'    => $request->user()->linkedin_url,
                    'is_open_to_work' => $request->user()->is_open_to_work,
                    'created_at'      => $request->user()->created_at,
                ] : null,
            ],
            'flash' => [
                'success' => session('success'),
                'error'   => session('error'),
            ],
            'notifications_unread' => $request->user()
                ? $request->user()->unreadNotifications()->count()
                : 0,
        ]);
    }
}
