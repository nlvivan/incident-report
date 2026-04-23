<?php

namespace App\Models;

use App\Enums\IncidentStatusEnum;
use App\Enums\IncidentTypeEnum;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Incident extends Model
{
    protected $fillable = [
        'type',
        'description',
        'image',
        'status',
        'long',
        'lat',
        'user_id',
    ];

    protected function casts(): array
    {
        return [
            'type' => IncidentTypeEnum::class,
            'status' => IncidentStatusEnum::class,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
