<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'username' => ['required', 'string', 'max:80', 'unique:users,username'],
            'email'    => ['required', 'email', 'max:120', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
            'role'     => ['sometimes', 'in:JOB_SEEKER,EMPLOYER'],
        ];
    }

    public function messages(): array
    {
        return [
            'username.unique' => 'Bu kullanıcı adı zaten alınmış.',
            'email.unique'    => 'Bu e-posta adresi zaten kayıtlı.',
            'password.min'    => 'Şifre en az 6 karakter olmalıdır.',
            'password.confirmed' => 'Şifreler eşleşmiyor.',
        ];
    }
}
