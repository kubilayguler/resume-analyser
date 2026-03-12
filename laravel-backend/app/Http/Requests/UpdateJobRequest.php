<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateJobRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'           => ['sometimes', 'string', 'max:120'],
            'job_description' => ['sometimes', 'string'],
            'location'        => ['sometimes', 'string', 'max:120'],
            'company'         => ['sometimes', 'string', 'max:120'],
            'category'        => ['nullable', 'string', 'max:100'],
            'is_active'       => ['sometimes', 'boolean'],
        ];
    }
}
