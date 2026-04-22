<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProfileWebController extends Controller
{
    public function show(Request $request): Response
    {
        return Inertia::render('Profile/Show');
    }

    public function update(Request $request): RedirectResponse
    {
        /** @var \App\Models\User $user */
        $user = $request->user();

        $data = $request->validate([
            'username'       => "required|string|min:2|max:80|unique:users,username,{$user->id}",
            'title'          => 'nullable|string|max:100',
            'bio'            => 'nullable|string|max:1000',
            'location'       => 'nullable|string|max:100',
            'phone'          => 'nullable|string|max:20',
            'linkedin_url'   => 'nullable|url|max:255',
            'is_open_to_work'=> 'boolean',
        ]);

        $user->update($data);

        return back()->with('success', 'Your profile has been updated!');
    }
}
