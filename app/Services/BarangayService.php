<?php

namespace App\Services;

use App\Models\Barangay;
use Illuminate\Database\Eloquent\Collection;

class BarangayService
{
    public function index(): Collection
    {
        return Barangay::orderBy('name')->get();
    }

    public function store(array $data): Barangay
    {
        return Barangay::create($data);
    }

    public function update(Barangay $barangay, array $data): Barangay
    {
        $barangay->update($data);

        return $barangay;
    }

    public function destroy(Barangay $barangay): void
    {
        $barangay->delete();
    }
}
