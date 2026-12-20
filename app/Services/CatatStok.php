<?php

namespace App\Services;

use App\Models\{Product, StockTransaction, User, Supplier};
use Illuminate\Support\Facades\{DB, Validator};
use Illuminate\Validation\ValidationException;

class CatatStok
{
    // Kolom DECIMAL(12,2) dihitung dalam perseratus satuan, tanpa pembulatan float.
    private function angka(string $jumlah): int
    {
        [$bulat, $pecahan] = array_pad(explode('.', $jumlah, 2), 2, '');
        return ((int) $bulat * 100) + (int) str_pad($pecahan, 2, '0');
    }

    private function desimal(int $jumlah): string
    {
        return sprintf('%d.%02d', intdiv($jumlah, 100), $jumlah % 100);
    }

    public function simpan(User $user, array $data): Product
    {
        abort_unless(in_array($user->role, ['admin', 'petugas'], true), 403);
        if (is_string($data['quantity'] ?? null)) {
            $data['quantity'] = str_replace(',', '.', trim($data['quantity']));
        }
        $v = Validator::make($data, [
            'product_id' => 'required|integer|exists:products,id',
            'unit' => 'required|string|max:255',
            'type' => 'required|in:masuk,keluar',
            'quantity' => ['required','numeric','min:0.01','regex:/^[0-9]{1,10}(?:[.][0-9]{1,2})?$/D'],
            'supplier_id' => 'nullable|prohibited_if:type,keluar|integer|exists:suppliers,id',
            'notes' => 'nullable|string|max:500',
            'ref' => ['required','string','regex:/^[0-9a-f]{24}$/D'],
        ], [
            'product_id.*' => 'Pilih bahan yang masih tersedia di daftar.',
            'quantity.*' => 'Jumlah harus positif dengan maksimal dua angka desimal.',
            'supplier_id.*' => 'Pemasok hanya boleh dipilih untuk stok masuk. Periksa daftar pemasok.',
            'type.*' => 'Pilih transaksi masuk atau keluar.',
            'ref.*' => 'Muat ulang halaman untuk membuat transaksi baru.',
            'unit.*' => 'Pilih kembali bahan baku.',
            'notes.*' => 'Catatan maksimal 500 karakter.',
        ])->validate();

        return DB::transaction(function () use ($user, $v) {
            $p = Product::lockForUpdate()->findOrFail($v['product_id']);
            if ($p->unit !== $v['unit']) {
                throw ValidationException::withMessages(['unit'=>'Satuan bahan berubah. Muat ulang halaman.']);
            }
            if (!empty($v['supplier_id'])) {
                Supplier::lockForUpdate()->findOrFail($v['supplier_id']);
            }
            $kode = 'CS-'.strtoupper($v['ref']);
            if (StockTransaction::where('transaction_code',$kode)->exists()) {
                throw ValidationException::withMessages(['ref'=>'Transaksi ini sudah tersimpan. Periksa riwayat.']);
            }
            $jumlah = $this->angka((string) $v['quantity']);
            $awal = $this->angka((string) $p->current_stock);
            $akhir = $awal + ($v['type'] === 'masuk' ? $jumlah : -$jumlah);
            if ($jumlah < 1 || $akhir < 0) {
                throw ValidationException::withMessages(['quantity'=>'Stok tidak cukup. Tersedia '.$p->current_stock.' '.$p->unit.'.']);
            }
            if ($akhir > 999999999999) {
                throw ValidationException::withMessages(['quantity'=>'Stok melebihi kapasitas kolom.']);
            }
            $trx = StockTransaction::create([
                'transaction_code' => $kode,
                'transaction_date' => now('Asia/Jakarta')->toDateString(),
                'type' => $v['type'],
                'user_id' => $user->id,
                'supplier_id' => $v['supplier_id'] ?? null,
                'notes' => $v['notes'] ?? null,
            ]);
            $trx->details()->create([
                'product_id' => $p->id,
                'quantity' => $this->desimal($jumlah),
                'unit_price' => $p->purchase_price,
            ]);
            $p->current_stock = $this->desimal($akhir);
            $p->save();
            return $p;
        }, 3);
    }
}
