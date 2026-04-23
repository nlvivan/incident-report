<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreIncidentRequest;
use App\Http\Resources\IncidentResource;
use App\Services\IncidentService;

class IncidentController extends Controller
{
    public function __construct(private IncidentService $incidentService) {}

    public function store(StoreIncidentRequest $request): IncidentResource
    {
        $data = $request->validated();

        $incident = $this->incidentService->store($data);

        return new IncidentResource($incident->load('user'));
    }
}
