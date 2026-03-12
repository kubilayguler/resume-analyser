<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'username'       => ['sometimes', 'string', 'max:80', 'unique:users,username,' . $this->user()->id],
            'title'          => ['nullable', 'string', 'max:100'],
            'bio'            => ['nullable', 'string'],
            'location'       => ['nullable', 'string', 'max:100'],
            'phone'          => ['nullable', 'string', 'max:20'],
            'linkedin_url'   => ['nullable', 'url', 'max:255'],
            'is_open_to_work'=> ['sometimes', 'boolean'],
        ];
    }
}
