<?php

namespace App\Http\Requests;

use App\Enums\IncidentStatusEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class UpdateIncidentRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'status' => ['required', new Enum(IncidentStatusEnum::class)],
        ];
    }
}
