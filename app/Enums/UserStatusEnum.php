<?php

namespace App\Enums;

enum UserStatusEnum: string
{
    case Active = 'active';
    case Blocked = 'blocked';
}
