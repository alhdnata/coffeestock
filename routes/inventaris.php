<?php

use App\Http\Controllers\{InventarisController, KedaiController, PemasokController};
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::get('/kategori', [KedaiController::class, 'index'])->name('inv.categories');
    Route::post('/kategori', [InventarisController::class, 'saveCategory'])->name('inv.category.save');
    Route::put('/kategori/{category}', [InventarisController::class, 'saveCategory'])->name('inv.category.update');
    Route::delete('/kategori/{category}', [InventarisController::class, 'deleteCategory'])->name('inv.category.delete');

    Route::get('/bahan', [KedaiController::class, 'index'])->name('inv.products');
    Route::post('/bahan', [InventarisController::class, 'saveProduct'])->name('inv.product.save');
    Route::put('/bahan/{product}', [InventarisController::class, 'saveProduct'])->name('inv.product.update');
    Route::delete('/bahan/{product}', [InventarisController::class, 'deleteProduct'])->name('inv.product.delete');

    Route::get('/pemasok', [KedaiController::class, 'index'])->name('inv.suppliers');
    Route::post('/pemasok', [PemasokController::class, 'save'])->name('inv.supplier.save');
    Route::put('/pemasok/{supplier}', [PemasokController::class, 'save'])->name('inv.supplier.update');
    Route::delete('/pemasok/{supplier}', [PemasokController::class, 'delete'])->name('inv.supplier.delete');
});
