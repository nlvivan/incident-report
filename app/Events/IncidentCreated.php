<?php

namespace App\Events;

use App\Http\Resources\IncidentResource;
use App\Models\Incident;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class IncidentCreated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Incident $incident) {}

    public function broadcastOn(): array
    {
        return [
            new Channel('incidents'),
        ];
    }

    public function broadcastWith(): array
    {
        $this->incident->load('user');

        return json_decode((new IncidentResource($this->incident))->toJson(), true);
    }

    public function broadcastAs(): string
    {
        return 'IncidentCreated';
    }
}
