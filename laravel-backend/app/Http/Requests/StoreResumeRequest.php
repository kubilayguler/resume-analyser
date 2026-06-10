<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreResumeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'job_id' => ['nullable', 'integer', 'exists:job_listings,id'],
            'file'   => ['required', 'file', 'mimes:pdf,docx,doc', 'max:10240'], // max 10 MB
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'CV file is required.',
            'file.mimes'    => 'Only PDF and DOCX files are accepted.',
            'file.max'      => 'File size can be a maximum of 10 MB.',
        ];
    }
}
