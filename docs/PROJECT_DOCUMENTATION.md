# Dokumentasi Proyek CoffeeStock

Dokumentasi ini mencerminkan migration, model, route, controller dan layanan yang tersedia di source code. Suite PHPUnit berhasil dijalankan di SQLite in-memory: 9 tes lulus dengan 58 assertion. Skenario dalam tabel yang diuji melalui PHPUnit ditandai sesuai hasil tersebut; itu bukan klaim pengujian manual pada browser.

## ERD aktual

Kolom migration yang digunakan di bawah ini: semua tabel inti memiliki `id`, `created_at`, dan `updated_at`, kecuali disebut lain. Tipe ringkas mengikuti deklarasi Laravel (`string`, `text`, `decimal`, `date`, enum).

```mermaid
erDiagram
    USERS {
        bigint id PK
        string name
        string email UK
        timestamp email_verified_at "nullable"
        string password
        string remember_token "nullable"
        string role "default petugas"
        timestamp created_at
        timestamp updated_at
    }
    CATEGORIES {
        bigint id PK
        string name
        text description "nullable"
        timestamp created_at
        timestamp updated_at
    }
    PRODUCTS {
        bigint id PK
        bigint category_id FK
        string code UK
        string name
        string unit
        decimal current_stock "12,2 default 0"
        decimal minimum_stock "12,2 default 0"
        decimal purchase_price "12,2 default 0"
        timestamp created_at
        timestamp updated_at
    }
    SUPPLIERS {
        bigint id PK
        string name
        string phone "nullable"
        text address "nullable"
        timestamp created_at
        timestamp updated_at
    }
    STOCK_TRANSACTIONS {
        bigint id PK
        string transaction_code UK
        enum type "masuk | keluar"
        bigint user_id FK
        bigint supplier_id FK "nullable"
        date transaction_date
        text notes "nullable"
        timestamp created_at
        timestamp updated_at
    }
    STOCK_TRANSACTION_DETAILS {
        bigint id PK
        bigint stock_transaction_id FK
        bigint product_id FK
        decimal quantity "12,2"
        decimal unit_price "12,2 default 0"
        timestamp created_at
        timestamp updated_at
    }
    CATEGORIES ||--o{ PRODUCTS : mengelompokkan
    USERS ||--o{ STOCK_TRANSACTIONS : mencatat
    SUPPLIERS o|--o{ STOCK_TRANSACTIONS : memasok
    STOCK_TRANSACTIONS ||--|{ STOCK_TRANSACTION_DETAILS : memiliki
    PRODUCTS ||--o{ STOCK_TRANSACTION_DETAILS : dirinci
```

### Penjelasan relasi dan batasan

- Kategori memiliki banyak produk; produk wajib memiliki kategori (`products.category_id`, cascade saat kategori dihapus di level FK; controller mencegah penghapusan jika masih ada bahan).
- Pengguna memiliki banyak header transaksi; penghapusan pengguna yang punya transaksi dibatasi oleh FK.
- Pemasok dapat terhubung ke banyak transaksi, tetapi `supplier_id` pada transaksi boleh kosong. Penghapusan pemasok akan mengosongkan FK di level database; controller aplikasi lebih ketat dan menolak penghapusan jika ada riwayat pemasok.
- Satu header transaksi memiliki satu atau lebih detail secara konsep relasi. Layanan saat ini membuat tepat satu detail untuk tiap header.
- Detail transaksi selalu merujuk ke produk; FK menolak penghapusan produk dengan detail transaksi.
- Hanya `products.code`, `stock_transactions.transaction_code`, dan `users.email` yang dideklarasikan unik di migration. Nama kategori/pemasok divalidasi unik pada aplikasi, tetapi tidak punya unique index database.
- Kolom tambahan Laravel seperti `password_reset_tokens`, `failed_jobs`, dan `personal_access_tokens` bukan entitas domain CoffeeStock dan tidak ditampilkan dalam ERD inti.

## Arsitektur aplikasi (MVC)

```mermaid
flowchart LR
    Browser[Browser: HTML CSS JavaScript] --> Routes[Routes web.php]
    Routes --> Guest[Coffee routes: login, home]
    Routes --> Auth[Middleware auth]
    Auth --> Pages[Dashboard / inventory / history routes]
    Pages --> Kedai[KedaiController]
    Pages --> Inventaris[InventarisController]
    Pages --> Supplier[PemasokController]
    Pages --> Transaction[TransaksiController]
    Guest --> Coffee[CoffeeController]
    Coffee --> UserModel[User model]
    Kedai --> Models[Eloquent Models]
    Inventaris --> Models
    Supplier --> Models
    Transaction --> Service[CatatStok service]
    Service --> Models
    Models --> DB[(MySQL database)]
    Kedai --> Blade[Blade: coffee.kedai]
    Coffee --> LoginView[Blade: coffee.login]
    Blade --> Browser
    LoginView --> Browser
```

Route `auth` mengamankan halaman privat dan logout/transaksi/inventaris. Login menggunakan `Auth::attempt`, validasi request, serta regenerasi sesi. `KedaiController` menyaring halaman dan data sesuai role. `InventarisController` dan `PemasokController` mengecek admin sebelum perubahan. `TransaksiController` meneruskan permintaan ke `CatatStok`; service memvalidasi payload, menerapkan aturan stok dan menulis header/detail/saldo. Model Eloquent memetakan tabel serta relasinya. `KedaiController` merender shell Blade `coffee.kedai` dengan state untuk UI JavaScript.

## Kontribusi orisinal yang terverifikasi

| Mekanisme | Implementasi yang ada | Manfaat dan beda dari CRUD biasa |
|---|---|---|
| Peringatan stok minimum | Dashboard menghitung produk dengan `current_stock <= minimum_stock`; UI mengelompokkan kondisi stok menjadi habis/menipis/aman. | CRUD biasa hanya menyimpan data; CoffeeStock memberi indikator tindak lanjut persediaan. Ini peringatan visual, bukan notifikasi otomatis, dan tidak melarang stok berada di bawah minimum. |
| Pencegahan transaksi ganda | UI menyediakan reference token, service menolak `transaction_code` yang sudah ada, dan kolom kode transaksi memiliki unique index. | Mengurangi risiko pengiriman ulang form mengubah saldo lebih dari sekali, di luar operasi CRUD standar. |
| Database transaction | `CatatStok::simpan` membungkus operasi dalam `DB::transaction` (hingga tiga percobaan). CRUD kategori/bahan/pemasok tertentu juga memakai transaksi. | Header, detail, dan saldo diperbarui sebagai satu unit; kegagalan tidak semestinya meninggalkan catatan parsial. |
| Konsistensi saldo | Baris produk dikunci `lockForUpdate`; jumlah desimal dihitung sebagai integer perseratus; stok keluar yang melebihi saldo, kuantitas nonpositif, dan kapasitas kolom ditolak. Unit yang dikirim harus sama dengan unit produk terkini. | Menghindari saldo negatif dan mengurangi race condition/pembulatan float saat dua perubahan terjadi berdekatan. Batas ini dijaga oleh service, bukan constraint SQL universal. |
| Jejak transaksi | Header mencatat user/tanggal/tipe/pemasok/catatan; detail mencatat jumlah dan snapshot harga satuan. | Perubahan saldo dapat ditelusuri, bukan sekadar mengedit angka persediaan langsung. |

## Alternatif desain dan keputusan

| Aspek | Alternatif A: ubah saldo langsung pada data bahan | Alternatif B: catat ledger transaksi dan perbarui saldo terkelola |
|---|---|---|
| Cara kerja | Admin/petugas mengedit `current_stock` seperti field CRUD biasa. | Setiap perubahan menjadi header `stock_transactions` dan detail `stock_transaction_details`; service menghitung saldo baru dalam transaksi database. |
| Kelebihan | Implementasi awal lebih sederhana dan jumlah tabel lebih sedikit. | Ada jejak pencatat, jenis, tanggal, pemasok, kuantitas dan snapshot harga; duplikasi, saldo negatif, race condition dan pembaruan parsial ditangani. |
| Kekurangan | Riwayat dan alasan perubahan tidak terjamin; salah edit langsung mengubah saldo tanpa audit. | Alur dan validasi lebih kompleks; butuh reference unik, tabel detail serta transaction/row lock. |
| Keputusan | Tidak dipilih untuk perubahan stok. | **Dipilih dan memang diimplementasikan** oleh `CatatStok::simpan`; `current_stock` hanya diperbarui sebagai hasil transaksi bisnis. |

Pilihan ledger sesuai kebutuhan inventaris dan memungkinkan riwayat stok diaudit, walaupun CRUD master bahan tetap dipakai untuk atribut seperti nama, satuan, kategori, harga, dan batas minimum.

## Skenario pengujian

Kolom hasil aktual dan status harus merefleksikan eksekusi nyata. Status otomatis merujuk ke PHPUnit pada environment SQLite in-memory; skenario manual ditandai “Belum diuji” sampai dilakukan dan dicatat oleh penguji.

| No. | Skenario | Langkah pengujian | Hasil yang diharapkan | Hasil aktual | Status |
|---:|---|---|---|---|---|
| 1 | Login berhasil | Kirim email/password valid pengguna admin melalui `POST /login`. | Sesi terautentikasi dan diarahkan ke dashboard. | Lulus: autentikasi dan redirect dashboard terverifikasi dalam PHPUnit. | Lulus (otomatis) |
| 2 | Login gagal | Kirim password yang salah melalui `POST /login`. | Kembali ke form dan pesan kesalahan tersedia; pengguna tidak terautentikasi. | Lulus: error email dan status guest terverifikasi dalam PHPUnit. | Lulus (otomatis) |
| 3 | Admin mengelola data bahan | Login sebagai admin, kirim data bahan valid ke `POST /bahan`, lalu periksa tabel `products`. | Bahan tersimpan, saldo awal tetap dikelola melalui transaksi stok. | Lulus: bahan tersimpan dengan saldo awal nol; petugas mendapat HTTP 403 untuk halaman/mutasi admin. | Lulus (otomatis) |
| 4 | Petugas melakukan stok masuk | Login petugas, siapkan produk lalu kirim `POST /transaksi` tipe `masuk` dengan jumlah dan reference valid. | Transaksi tersimpan dan saldo bertambah sesuai jumlah. | Lulus: stok naik dari 0,00 menjadi 3,25 dan header/detail tersimpan. | Lulus (otomatis) |
| 5 | Petugas melakukan stok keluar | Siapkan saldo yang cukup dan kirim transaksi tipe `keluar`. | Transaksi tersimpan dan saldo berkurang sesuai jumlah. | Lulus: stok turun dari 3,25 menjadi 2,00. | Lulus (otomatis) |
| 6 | Stok tidak boleh negatif | Kirim transaksi keluar dengan jumlah lebih besar dari saldo. | Validasi menolak transaksi; saldo dan detail tidak berubah. | Lulus: jumlah 1,01 ditolak saat saldo 1,00; saldo tetap dan transaksi/detail tidak dibuat. | Lulus (otomatis) |
| 7 | Input tidak valid ditolak | Kirim jumlah nol/format jumlah tidak didukung atau field wajib kosong. | Validasi server menolak input dan tidak membuat transaksi. | Lulus: jumlah 0, -1, dan 0,001 ditolak; tidak ada transaksi tersimpan. | Lulus (otomatis) |
| 8 | Petugas dilarang halaman admin | Login petugas lalu akses `GET /kategori` (atau halaman pengguna/pemasok). | Server mengembalikan HTTP 403. | Lulus: `GET /kategori` dan `POST /bahan` menghasilkan HTTP 403 untuk petugas. | Lulus (otomatis) |

**Ringkasan PHPUnit aktual:** 9 tes lulus, 58 assertions, 0 gagal; durasi 0,78 detik. Perintah terakhir yang berhasil dijalankan adalah `php artisan test`, setelah mengaktifkan permanen modul `pdo_sqlite` dan `sqlite3` pada PHP CLI yang dipakai Laragon. PHPUnit menggunakan SQLite in-memory (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`); database MySQL aplikasi tidak digunakan dan tidak dimigrasikan oleh test run ini. Pengujian dijalankan pada 20 Desember 2026 dengan PHP 8.1.10.

### Mengaktifkan driver SQLite untuk PHPUnit di Laragon

1. Jalankan `php --ini` di terminal yang digunakan untuk test dan identifikasi baris **Loaded Configuration File**.
2. Buat backup file `php.ini` tersebut sebelum mengubahnya.
3. Pastikan `php_pdo_sqlite.dll` dan `php_sqlite3.dll` ada pada folder `ext` untuk versi PHP aktif dan `extension_dir` mengarah ke folder itu.
4. Aktifkan `extension=pdo_sqlite` dan `extension=sqlite3` di `php.ini` dengan menghapus awalan komentar `;`.
5. Buka terminal baru, jalankan `php -m`, lalu pastikan `pdo_sqlite` dan `sqlite3` tampil. Jalankan `php artisan test`.
6. Alternatif satu-kali jika DLL tersedia tanpa mengedit INI: `php -d extension=php_pdo_sqlite.dll -d extension=php_sqlite3.dll vendor/bin/phpunit`.

Konfigurasi PHPUnit di [phpunit.xml](../phpunit.xml) memaksa database in-memory melalui `force="true"`. Jangan hapus pengaturan itu atau arahkan test ke database MySQL utama.

### Cara mencatat skenario manual

Jalankan langkah di aplikasi lokal dengan akun non-produksi, catat tanggal, versi/commit, role, hasil aktual (termasuk kode HTTP/pesan yang terlihat), dan tandai lulus/gagal setelah membandingkan dengan harapan. Jangan menuliskan kredensial atau data pelanggan nyata di laporan.

## Template pengukuran efektivitas

Bandingkan pencatatan manual dan penggunaan CoffeeStock untuk tugas yang sama, dengan jenis transaksi dan kondisi awal sebanding. Lakukan beberapa pengulangan, catat waktu nyata, dan hitung rerata setelah data dikumpulkan. Jangan mengisi nilai perkiraan sebagai hasil.

| Metode | Tugas | Pengulangan | Waktu selesai (detik) | Tugas berhasil (ya/tidak) | Jumlah langkah | Jumlah kesalahan/koreksi | Catatan |
|---|---|---:|---:|---|---:|---:|---|
| Manual | Catat satu stok masuk |  |  |  |  |  |  |
| CoffeeStock | Catat satu stok masuk |  |  |  |  |  |  |
| Manual | Catat satu stok keluar dan perbarui saldo |  |  |  |  |  |  |
| CoffeeStock | Catat satu stok keluar |  |  |  |  |  |  |

Ringkasan setelah pengukuran nyata:

| Indikator | Manual | CoffeeStock | Cara hitung |
|---|---:|---:|---|
| Rerata waktu penyelesaian (detik) |  |  | Total waktu dibagi jumlah pengulangan |
| Tingkat keberhasilan tugas (%) |  |  | Tugas berhasil dibagi total tugas × 100% |
| Rerata jumlah langkah |  |  | Total langkah dibagi jumlah pengulangan |
| Rerata kesalahan/koreksi |  |  | Total kesalahan/koreksi dibagi jumlah pengulangan |

## Batasan dan catatan audit

- Role pengguna saat ini admin/petugas; halaman pengguna hanya daftar baca-saja dan seeder proyek tidak menyediakan akun demo.
- Peringatan minimum bersifat visual; transaksi masih bisa membawa stok ke bawah batas minimum selama hasilnya tidak negatif.
- Nama kategori/pemasok hanya unik melalui validasi aplikasi, bukan unique index database.
- Source sebelumnya memiliki dua deklarasi `GET /` (web.php dan coffee.php); deklarasi starter `welcome` yang tertimpa telah dihapus dari web.php dan tes starter diperbarui agar memeriksa redirect CoffeeStock ke login.
- Skrip `tests/CoffeeStockCek.php` adalah smoke test manual yang menuntut MySQL lokal bernama `coffeestock`; skrip ini tidak dijalankan oleh PHPUnit dan tidak boleh diarahkan ke database produksi. Tes PHPUnit baru menggunakan database in-memory.
