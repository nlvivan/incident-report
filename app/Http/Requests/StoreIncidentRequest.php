<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreIncidentRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'type' => ['required'],
            'description' => ['required', 'string'],
            'image' => ['nullable', 'image', 'max:2048'],
            'long' => ['required', 'string'],
            'lat' => ['required', 'string'],
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ];
    }
}
