<?php

namespace App\Services;

use App\Events\IncidentCreated;
use App\Models\Incident;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Storage;

class IncidentService
{
    public function index(): Collection
    {
        return Incident::with('user')->latest()->get();
    }

    public function store(array $data): Incident
    {
        if (isset($data['image'])) {
            $data['image'] = $data['image']->store('incidents', 'public');
        }

        $incident = Incident::create($data);

        IncidentCreated::dispatch($incident);

        return $incident;
    }

    public function update(Incident $incident, array $data): Incident
    {
        $incident->update($data);

        return $incident;
    }

    public function destroy(Incident $incident): void
    {
        if ($incident->image) {
            Storage::disk('public')->delete($incident->image);
        }

        $incident->delete();
    }
}
