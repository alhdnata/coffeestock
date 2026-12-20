<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\{Rule, ValidationException};

class PemasokController extends Controller
{
    public function save(Request $request, ?Supplier $supplier = null)
    {
        abort_unless($request->user()->role === 'admin', 403);
        $supplier ??= new Supplier();
        $data = $request->validate([
            'name' => ['required','string','max:120',Rule::unique('suppliers','name')->ignore($supplier->id)],
            'phone' => ['nullable','string','max:32','regex:/^[0-9 ()+.-]+$/'],
            'address' => 'nullable|string|max:500',
        ], [
            'name.unique' => 'Nama pemasok sudah digunakan.',
            'name.required' => 'Isi nama pemasok.',
            'phone.regex' => 'Periksa nomor telepon pemasok.',
        ]);
        $supplier->fill($data)->save();
        return redirect()->route('inv.suppliers')->with('status','Data pemasok tersimpan.');
    }

    public function delete(Request $request, Supplier $supplier)
    {
        abort_unless($request->user()->role === 'admin', 403);
        DB::transaction(function () use ($supplier) {
            $row = Supplier::lockForUpdate()->findOrFail($supplier->id);
            if ($row->transactions()->exists()) {
                throw ValidationException::withMessages(['supplier_id'=>'Pemasok ini sudah tercatat di riwayat transaksi.']);
            }
            $row->delete();
        });
        return redirect()->route('inv.suppliers')->with('status','Pemasok dihapus.');
    }
}
