<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBarangayRequest;
use App\Http\Requests\UpdateBarangayRequest;
use App\Models\Barangay;
use App\Services\BarangayService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class BarangayController extends Controller
{
    public function __construct(private BarangayService $barangayService) {}

    public function index(): Response
    {
        return Inertia::render('barangays/index', [
            'barangays' => $this->barangayService->index(),
        ]);
    }

    public function store(StoreBarangayRequest $request): RedirectResponse
    {
        $this->barangayService->store($request->validated());

        return redirect()->back();
    }

    public function update(UpdateBarangayRequest $request, Barangay $barangay): RedirectResponse
    {
        $this->barangayService->update($barangay, $request->validated());

        return redirect()->back();
    }

    public function destroy(Barangay $barangay): RedirectResponse
    {
        $this->barangayService->destroy($barangay);

        return redirect()->back();
    }
}
