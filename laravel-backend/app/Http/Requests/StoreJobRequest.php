<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreJobRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title'           => ['required', 'string', 'max:120'],
            'job_description' => ['required', 'string'],
            'location'        => ['required', 'string', 'max:120'],
            'company'         => ['required', 'string', 'max:120'],
            'category'        => ['nullable', 'string', 'max:100'],
            'is_active'       => ['sometimes', 'boolean'],
        ];
    }
}
