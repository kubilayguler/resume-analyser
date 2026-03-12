<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProfileRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * GET /api/users/profile
     */
    public function profile(Request $request): JsonResponse
    {
        return response()->json($this->formatUser($request->user()));
    }

    /**
     * PUT /api/users/profile
     */
    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $request->user()->update($request->validated());

        return response()->json($this->formatUser($request->user()->fresh()));
    }

    /**
     * GET /api/users/{id}  (public profile)
     */
    public function show(User $user): JsonResponse
    {
        return response()->json([
            'id'             => $user->id,
            'username'       => $user->username,
            'title'          => $user->title,
            'bio'            => $user->bio,
            'location'       => $user->location,
            'linkedin_url'   => $user->linkedin_url,
            'is_open_to_work'=> $user->is_open_to_work,
            'role'           => $user->role,
        ]);
    }

    // -------------------------------------------------------------------------

    private function formatUser(User $user): array
    {
        return [
            'id'             => $user->id,
            'username'       => $user->username,
            'email'          => $user->email,
            'role'           => $user->role,
            'title'          => $user->title,
            'bio'            => $user->bio,
            'location'       => $user->location,
            'phone'          => $user->phone,
            'linkedin_url'   => $user->linkedin_url,
            'is_open_to_work'=> $user->is_open_to_work,
            'created_at'     => $user->created_at,
        ];
    }
}
