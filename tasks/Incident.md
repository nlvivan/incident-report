# Incident Module

This module manages incidents reported by users.

The sidebar label for this feature should be:

**Incident**

**Description**

This module is used to manage incidents reported by users.

store method: user can report incidents (api) since it use mobile app on this

---

# Table Structure

Table: `incidents`

| Column      | Type      | Description                                          |
| ----------- | --------- | ---------------------------------------------------- |
| id          | bigint    | Primary Key                                          |
| type        | string    | Enum class (Fire, Crime, Incident, Rescue, Disaster) |
| description | text      | Description of the incident                          |
| image       | string    | Image path                                           |
| status      | string    | Enum class (pending, reported, finish)               |
| long        | double    | Longitude                                            |
| lat         | double    | Latitude                                             |
| user_id     | bigint    | User who reported the incident                       |
| created_at  | timestamp | Record creation                                      |
| updated_at  | timestamp | Record update                                        |

---

# Migration

```php
Schema::create('incidents', function (Blueprint $table) {
    $table->id();
    $table->string('type');
    $table->text('description');
    $table->string('image')->nullable();
    $table->string('status')->default('pending');
    $table->double('long');
    $table->double('lat');
    $table->foreignId('user_id')->constrained()->cascadeOnDelete();
    $table->timestamps();
});


```

# Enums

```php
namespace App\Enums;

enum IncidentTypeEnum: string
{
    case FIRE = 'Fire';
    case CRIME = 'Crime';
    case INCIDENT = 'Incident';
    case RESCUE = 'Rescue';
    case DISASTER = 'Disaster';
}

namespace App\Enums;

enum IncidentStatusEnum: string
{
    case PENDING = 'pending';
    case REPORTED = 'reported';
    case FINISH = 'finish';
}
```
