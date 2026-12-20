<?php

use App\Http\Controllers\{CoffeeController, KedaiController, TransaksiController};
use Illuminate\Support\Facades\Route;

Route::get('/', [CoffeeController::class, 'home']);
Route::get('/login', [CoffeeController::class, 'form'])->name('login');
Route::post('/login', [CoffeeController::class, 'login'])->middleware('throttle:6,1')->name('coffee.login');
Route::middleware('auth')->group(function () {
    Route::post('/logout', [CoffeeController::class, 'logout'])->name('logout');
    Route::get('/dashboard', [KedaiController::class, 'index'])->name('dashboard');
    Route::get('/pengguna', [KedaiController::class, 'index'])->name('coffee.users');
    Route::get('/laporan', [KedaiController::class, 'index'])->name('coffee.report');
    Route::get('/transaksi', [KedaiController::class, 'index'])->name('coffee.history');
    Route::post('/transaksi', [TransaksiController::class, 'store'])->name('coffee.store');
});
