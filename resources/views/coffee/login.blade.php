<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Masuk | CoffeeStock</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('kedai/cangkir.svg') }}">
    <link rel="stylesheet" href="{{ asset('kedai/kedai.css') }}">
    @vite('resources/js/app.js')
</head>
<body class="signin">
    <aside class="loginIntro">
        <div class="loginBrand brand"><img src="{{ asset('kedai/cangkir.svg') }}" alt="">CoffeeStock</div>
        <div class="loginStory">
            <span class="loginKicker">INVENTARIS KEDAI KOPI</span>
            <h2>Kelola stok.<br>Seduh lebih baik.</h2>
            <p>Kelola persediaan kedai kopi dengan mudah, efisien, dan terorganisir.</p>
        </div>
        <div class="loginPlant" aria-hidden="true"></div>
        <span class="loginSideNote">Dibuat untuk operasional kedai yang lebih baik</span>
    </aside>
    <main class="loginMain">
        <form class="loginCard" method="post" action="{{ route('coffee.login') }}">
            @csrf
            <span class="loginEyebrow">COFFEESTOCK · INVENTARIS</span>
            <h1>Selamat datang</h1>
            <p class="loginLead">Masuk untuk melanjutkan pengelolaan persediaan kedai Anda.</p>
            @if($errors->any())
                <p class="loginError" role="alert"><span aria-hidden="true">!</span>{{ $errors->first() }}</p>
            @endif
            <label for="login-email">Email</label>
            <div class="loginField">
                <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path></svg>
                <input id="login-email" type="email" name="email" value="{{ old('email') }}" autocomplete="username" placeholder="nama@kedai.com" required autofocus>
            </div>
            <label for="login-password">Kata sandi</label>
            <div class="loginField passwordField">
                <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v3"></path></svg>
                <input id="login-password" type="password" name="password" autocomplete="current-password" placeholder="Masukkan kata sandi" required>
                <button class="passwordToggle" type="button" data-password-toggle aria-label="Tampilkan kata sandi" aria-pressed="false">
                    <svg class="eyeOpen" aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    <svg class="eyeClosed" aria-hidden="true" viewBox="0 0 24 24"><path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"></path><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a14.5 14.5 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1 0 2-.2 2.8-.5"></path></svg>
                </button>
            </div>
            <button class="primary loginSubmit" type="submit"><span>Masuk</span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"></path></svg></button>
            <p class="loginAccess">Akses khusus pengguna terdaftar</p>
        </form>
        <footer class="loginCopyright">© {{ date('Y') }} CoffeeStock <span>·</span> Persediaan kedai lebih teratur</footer>
    </main>
</body>
</html>
