<?php

use App\Http\Controllers\BarangayController;
use App\Http\Controllers\IncidentController;
use App\Http\Controllers\UserController;
use App\Models\Incident;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Auth::loginUsingId(1);

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard', [
            'incidents' => Incident::with('user:id,name,email')
                ->latest()
                ->take(10)
                ->get(),
        ]);
    })->name('dashboard');
    Route::resource('barangays', BarangayController::class)
        ->only(['index', 'store', 'update', 'destroy']);
    Route::resource('incidents', IncidentController::class)
        ->only(['index', 'show', 'update', 'destroy']);
    Route::resource('users', UserController::class)
        ->only(['index', 'store', 'update', 'destroy']);
});

require __DIR__.'/settings.php';
