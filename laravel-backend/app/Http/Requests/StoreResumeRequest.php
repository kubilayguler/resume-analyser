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
            'file.required' => 'CV dosyası zorunludur.',
            'file.mimes'    => 'Yalnızca PDF ve DOCX dosyaları kabul edilmektedir.',
            'file.max'      => 'Dosya boyutu en fazla 10 MB olabilir.',
        ];
    }
}
