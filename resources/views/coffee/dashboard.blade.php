@extends('coffee.layout')
@section('title', 'Dashboard')
@section('content')
<small>RINGKASAN INVENTARIS</small>
<h1>Halo, {{ auth()->user()->name }}</h1>
<div class="cards">
<article>Bahan baku<b>{{ $total }}</b></article>
<article>Kategori<b>{{ $categories }}</b></article>
<article class="warn">Perlu diisi ulang<b>{{ $lowCount }}</b></article>
</div>
<section>
<h2>Peringatan stok minimum</h2>
@forelse($lowItems as $item)
<p><strong>{{ $item->name }}</strong> &middot; Sisa {{ $item->current_stock }} {{ $item->unit }} (minimum {{ $item->minimum_stock }} {{ $item->unit }})</p>
@empty
<p>{{ $total ? 'Semua bahan masih di atas batas minimum.' : 'Belum ada bahan untuk dipantau.' }}</p>
@endforelse
</section>
<section id="stok">
<h2>Stok bahan</h2>
<table><thead><tr><th>Bahan</th><th>Kategori</th><th>Stok</th><th>Status</th></tr></thead><tbody>
@forelse($items as $item)
<tr><td>{{ $item->name }}</td><td>{{ $item->category?->name }}</td><td>{{ $item->current_stock }} {{ $item->unit }}</td>
<td><span class="{{ $item->current_stock <= $item->minimum_stock ? 'warn' : 'ok' }}">{{ $item->current_stock <= $item->minimum_stock ? 'Isi ulang' : 'Aman' }}</span></td></tr>
@empty
<tr><td colspan="4">Belum ada data bahan baku.</td></tr>
@endforelse
</tbody></table>
</section>
<section id="riwayat"><h2>Transaksi terbaru</h2>
@forelse($recent as $row)
<p>{{ $row->transaction_date->format('d/m/Y') }} &middot; {{ $row->transaction_code }} &middot; {{ ucfirst($row->type) }} &middot; {{ $row->user?->name }}</p>
@empty
<p>Belum ada transaksi.</p>
@endforelse
</section>
@endsection