<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>CoffeeStock</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('kedai/cangkir.svg') }}">
    <link rel="stylesheet" href="{{ asset('kedai/kedai.css') }}">
    @vite('resources/js/app.js')
</head>
<body>
    <noscript>Aktifkan JavaScript untuk membuka buku stok.</noscript>
    <div id="app"></div>
    <div id="toastRegion" class="toastRegion" aria-live="polite" aria-atomic="false"></div>
    <dialog id="dialog" aria-labelledby="dialogTitle"></dialog>
    <script>window.kedai = {{ Illuminate\Support\Js::from($state) }};</script>
    <script src="{{ asset('kedai/gambar.js') }}"></script>
    <script src="{{ asset('kedai/kedai.js') }}"></script>
</body>
</html>
