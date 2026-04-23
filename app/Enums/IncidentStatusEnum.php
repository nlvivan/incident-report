<?php

namespace App\Enums;

enum IncidentStatusEnum: string
{
    case Pending = 'pending';
    case Reported = 'reported';
    case Finish = 'finish';
}
