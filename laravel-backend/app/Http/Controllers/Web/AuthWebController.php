<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthWebController extends Controller
{
    // ── Register ─────────────────────────────────────────────────────────────

    public function registerForm(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'username' => 'required|string|min:2|max:80|unique:users',
            'email'    => 'required|email|max:120|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role'     => 'in:JOB_SEEKER,EMPLOYER',
        ]);

        /** @var User $user */
        $user = User::create([
            'username' => $data['username'],
            'email'    => $data['email'],
            'password' => $data['password'],
            'role'     => $data['role'] ?? User::ROLE_JOB_SEEKER,
        ]);

        Auth::login($user);

        return redirect('/dashboard')->with('success', 'Your account was created successfully!');
    }

    // ── Login ─────────────────────────────────────────────────────────────────

    public function loginForm(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email'    => 'required|email',
            'password' => 'required|string',
        ]);

        $remember = $request->boolean('remember');

        if (! Auth::attempt($credentials, $remember)) {
            return back()->withErrors(['email' => 'Invalid email or password.'])->onlyInput('email');
        }

        $request->session()->regenerate();

        return redirect()->intended('/dashboard')->with('success', 'You have successfully logged in.');
    }

    // ── Logout ────────────────────────────────────────────────────────────────

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/login')->with('success', 'You have successfully logged out.');
    }
}
