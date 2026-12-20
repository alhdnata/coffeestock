<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Database\QueryException;
use App\Services\CatatStok;

class TransaksiController extends Controller
{
    public function store(Request $request, CatatStok $service)
    {
        try {
            $product = $service->simpan($request->user(), $request->only([
                'product_id', 'type', 'quantity', 'unit', 'ref', 'notes', 'supplier_id',
            ]));
        } catch (QueryException $e) {
            Log::warning('Transaksi stok tidak selesai.', ['kode'=>$e->getCode()]);
            return redirect()->route('coffee.history')->withErrors([
                'ref'=>'Periksa riwayat transaksi sebelum mencoba lagi.',
            ]);
        }
        $stok = str_replace('.', ',', $product->current_stock);
        return redirect()->route('dashboard')->with(
            'status', "Transaksi tersimpan. Stok {$product->name} sekarang {$stok} {$product->unit}."
        );
    }
}
