<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Terjadi kesalahan | CoffeeStock</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('kedai/cangkir.svg') }}">
    <link rel="stylesheet" href="{{ asset('kedai/kedai.css') }}">
</head>
<body class="errorPage">
    <main class="errorCard">
        <img src="{{ asset('kedai/cangkir.svg') }}" alt="CoffeeStock" class="errorLogo">
        <span class="errorCode">500</span>
        <h1>Terjadi kendala</h1>
        <p>Maaf, CoffeeStock sedang mengalami gangguan. Silakan coba kembali beberapa saat lagi.</p>
        <a class="primary errorAction" href="{{ url('/') }}">Kembali ke CoffeeStock</a>
    </main>
</body>
</html>
