<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateIncidentRequest;
use App\Models\Incident;
use App\Services\IncidentService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class IncidentController extends Controller
{
    public function __construct(private IncidentService $incidentService) {}

    public function index(): Response
    {
        return Inertia::render('incidents/index', [
            'incidents' => $this->incidentService->index(),
        ]);
    }

    public function show(Incident $incident): Response
    {
        $incident->load('user');

        return Inertia::render('incidents/show', [
            'incident' => $incident,
        ]);
    }

    public function update(UpdateIncidentRequest $request, Incident $incident): RedirectResponse
    {
        $this->incidentService->update($incident, $request->validated());

        return redirect()->back();
    }

    public function destroy(Incident $incident): RedirectResponse
    {
        $this->incidentService->destroy($incident);

        return redirect()->back();
    }
}
