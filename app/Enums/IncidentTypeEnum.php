<?php

namespace App\Enums;

enum IncidentTypeEnum: string
{
    case Fire = 'Fire';
    case Crime = 'Crime';
    case Incident = 'Incident';
    case Rescue = 'Rescue';
    case Disaster = 'Disaster';
}
