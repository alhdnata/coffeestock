# CoffeeStock

CoffeeStock adalah aplikasi web untuk mengelola persediaan bahan baku kedai kopi. Aplikasi mencatat kategori, bahan, pemasok, pengguna, serta transaksi stok masuk dan keluar melalui Laravel MVC.

## Tujuan

Membantu kedai mencatat perubahan persediaan secara terstruktur, mengetahui stok terkini dan bahan yang mencapai batas minimum, serta menelusuri siapa yang mencatat setiap transaksi.

## Teknologi

- Laravel 10 dan PHP 8.1+
- MySQL untuk penggunaan aplikasi
- Eloquent ORM dan Blade; antarmuka utama berupa shell Blade yang menggunakan JavaScript
- PHPUnit 10 untuk pengujian
- SQLite in-memory khusus proses pengujian PHPUnit (tidak memakai database aplikasi)

## Fitur utama

- Login dan logout dengan sesi Laravel; login dibatasi enam percobaan per menit.
- Ringkasan persediaan, riwayat transaksi, dan laporan stok.
- CRUD admin untuk kategori, bahan baku, dan pemasok.
- Pencatatan stok masuk dan keluar oleh admin maupun petugas.
- Peringatan visual ketika `current_stock <= minimum_stock`.
- Validasi jumlah, satuan, pemasok dan peran, penolakan stok negatif, pencegahan pengiriman ulang transaksi, serta transaksi database untuk menjaga konsistensi.
- Riwayat mencatat pengguna, pemasok (jika ada), jenis, tanggal, catatan, jumlah, dan harga satuan saat transaksi.

## Role dan akses

| Role | Hak akses |
|---|---|
| Admin | Seluruh halaman, melihat data sensitif inventaris, dan mengelola kategori, bahan, serta pemasok. Dapat mencatat transaksi stok. |
| Petugas | Ringkasan, bahan, riwayat, laporan, dan transaksi stok. Tidak dapat membuka halaman pengguna, kategori, atau pemasok dan tidak dapat menjalankan CRUD inventaris. |

Pemeriksaan autentikasi dilakukan middleware `auth`; pemeriksaan role ada pada controller dan layanan transaksi. Halaman pengguna saat ini berupa daftar baca-saja; tidak ada CRUD pengguna.

## Struktur database

Tabel inti adalah `users`, `categories`, `products`, `suppliers`, `stock_transactions`, dan `stock_transaction_details`. `products.category_id` mengarah ke kategori. Header transaksi mengarah ke pencatat (`user_id`) dan secara opsional pemasok (`supplier_id`); detail transaksi menghubungkan header dengan produk. Diagram kolom dan relasi lengkap serta diagram MVC tersedia di [docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md).

## Instalasi lokal (PowerShell)

Pastikan PHP 8.1+, Composer, MySQL, dan ekstensi PHP yang dibutuhkan Laravel tersedia. Dari direktori proyek:

1. Pasang dependensi PHP: `composer install`.
2. Jika membuat instalasi lokal baru, salin `.env.example` menjadi `.env`, lalu isi koneksi MySQL lokal dan `APP_KEY` sesuai instalasi Anda. Jangan menimpa `.env` yang sudah ada.
3. Buat key untuk instalasi lokal baru dengan `php artisan key:generate`.
4. Untuk **database lokal kosong saja**, jalankan `php artisan migrate`. Jangan memakai `migrate:fresh` pada database yang berisi data. Sebelum migrasi ke database berisi data, buat backup dan tinjau migrasi terlebih dahulu.
5. Jalankan aplikasi dengan `php artisan serve`, lalu buka URL yang ditampilkan.

Proyek tidak menyediakan akun demo atau seeder akun admin. Siapkan akun melalui proses registrasi yang sudah dikonfigurasi atau administrasi database lokal; pastikan role-nya `admin` atau `petugas`. Kolom role secara default bernilai `petugas`.

## Menjalankan pengujian

Konfigurasi PHPUnit proyek memaksa `DB_CONNECTION=sqlite` dan `DB_DATABASE=:memory:`, sehingga migrasi dan fixture tes terisolasi dan tidak menyentuh database MySQL dari `.env`. PHPUnit membutuhkan ekstensi PHP `pdo_sqlite` dan `sqlite3`.

### Mengaktifkan SQLite pada Laragon (Windows)

1. Periksa PHP CLI yang dipakai dengan `php --ini`; buka lokasi **Loaded Configuration File** yang ditampilkan. Pastikan Laragon memakai versi PHP yang sama dengan terminal.
2. Buat salinan cadangan `php.ini` sebelum mengeditnya.
3. Pastikan file `php_pdo_sqlite.dll` dan `php_sqlite3.dll` tersedia di subfolder `ext` untuk versi PHP tersebut. Pastikan `extension_dir` pada `php.ini` menunjuk ke folder `ext` yang benar.
4. Di `php.ini`, aktifkan deklarasi `extension=pdo_sqlite` dan `extension=sqlite3` (hapus tanda komentar `;` di depannya). Simpan konfigurasi.
5. Buka ulang terminal Laragon/PowerShell agar memakai proses PHP baru, lalu jalankan `php -m`. Pastikan daftar modul menampilkan `pdo_sqlite` dan `sqlite3`.
6. Jalankan `php artisan test` dari direktori proyek.

Alternatif untuk tes sekali jalan, tanpa mengubah `php.ini`, jika DLL tersedia:

```powershell
php -d extension=php_pdo_sqlite.dll -d extension=php_sqlite3.dll vendor/bin/phpunit
```

Tes otomatis terakhir pada lingkungan pengembangan ini dijalankan menggunakan `php artisan test` setelah ekstensi SQLite diaktifkan di `php.ini`; hasilnya **9 tes lulus, 58 assertions, 0 gagal** (durasi 0,78 detik). Rincian skenario ada di [dokumentasi proyek](docs/PROJECT_DOCUMENTATION.md). Tes tidak menjalankan migrasi pada database MySQL aplikasi.

Laporan skenario, status tes, alternatif desain, ERD, arsitektur MVC, kontribusi orisinal, dan template pengukuran efektivitas manual-vs-aplikasi ada pada [dokumentasi proyek](docs/PROJECT_DOCUMENTATION.md). Jangan mengisi template efektivitas sebelum pengukuran nyata dilakukan.
