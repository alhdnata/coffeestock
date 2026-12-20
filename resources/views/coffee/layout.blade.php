<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>@yield('title') | CoffeeStock</title>
<link rel="stylesheet" href="{{ asset('coffee.css') }}">
</head>
<body>
<div class="shell">
<aside>
<div class="brand"><i></i>CoffeeStock</div>
@auth
<nav>
<a href="{{ route('dashboard') }}">Ringkasan</a>
<a href="{{ route('dashboard') }}#stok">Stok bahan</a>
<a href="{{ route('dashboard') }}#riwayat">Riwayat transaksi</a>
@if(auth()->user()->role === 'admin')
<a href="{{ route('coffee.users') }}">Pengguna</a>
@endif
</nav>
<footer>
<strong>{{ auth()->user()->name }}</strong><br>{{ ucfirst(auth()->user()->role) }}
<form method="post" action="{{ route('logout') }}">
@csrf
<button>Keluar</button>
</form>
</footer>
@else
<div class="pitch"><small>INVENTARIS KEDAI</small><h2>Setiap cangkir berawal dari stok yang cukup.</h2></div>
@endauth
</aside>
<main>@yield('content')</main>
</div>
</body>
</html>