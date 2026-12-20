<?php
// Jalankan di proyek lokal melalui php tests/CoffeeStockCek.php.
use App\Http\Controllers\KedaiController;
use App\Models\{Category, Product, User, Supplier, StockTransaction};
use App\Services\CatatStok;
use Illuminate\Support\Facades\{Auth, DB, Route};
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

if (PHP_SAPI !== 'cli') exit(1);
chdir(dirname(__DIR__));
require 'vendor/autoload.php';
$app = require 'bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

function cek(bool $ok, string $label): void
{
    if (!$ok) throw new RuntimeException("Gagal: ".$label);
    echo "[OK] ".$label.PHP_EOL;
}

function harusDitolak(callable $action, string $field): bool
{
    try {
        $action();
    } catch (ValidationException $e) {
        return isset($e->errors()[$field]);
    }
    return false;
}

try {
    if (!$app->environment('local') || DB::connection()->getDatabaseName() !== 'coffeestock' ||
        DB::connection()->getDriverName() !== 'mysql') {
        throw new RuntimeException('Pengujian hanya untuk MySQL lokal dengan DB_DATABASE=coffeestock.');
    }
    $tables = ['categories','products','suppliers','stock_transactions','stock_transaction_details'];
    $engines = DB::table('information_schema.TABLES')->where('TABLE_SCHEMA','coffeestock')
        ->whereIn('TABLE_NAME',$tables)->where('ENGINE','InnoDB')->count();
    cek($engines === count($tables),'Tabel persediaan menggunakan InnoDB');
    $admin = User::where('role','admin')->firstOrFail();
    $staff = User::where('role','petugas')->firstOrFail();
    $service = new CatatStok();
    $handler = new KedaiController();
    app('view')->share('errors',new Illuminate\Support\ViewErrorBag());
    view('coffee.login')->render();
    DB::beginTransaction();
    try {
        $name = 'CEK-'.bin2hex(random_bytes(6));
        $category = Category::create(['name'=>$name]);
        $supplier = Supplier::create(['name'=>$name]);
        $p = Product::create([
            'name'=>$name,'code'=>$name,'unit'=>'kg','category_id'=>$category->id,
            'minimum_stock'=>'1.00','purchase_price'=>'120000.00',
        ]);
        $data = fn($type,$amount) => [
            'product_id'=>$p->id,'unit'=>'kg','type'=>$type,'quantity'=>$amount,
            'ref'=>bin2hex(random_bytes(12)),
        ];
        $in = $data('masuk','2,25') + ['supplier_id'=>$supplier->id];
        $service->simpan($admin,$in);
        cek(number_format((float)$p->fresh()->current_stock,2,'.','') === '2.25','Stok masuk desimal dan pembacaan koma');
        cek(harusDitolak(fn()=>$service->simpan($admin,$in),'ref'),'Kirim ulang transaksi ditolak');
        $service->simpan($staff,$data('keluar','1.25'));
        cek(number_format((float)$p->fresh()->current_stock,2,'.','') === '1.00','Stok keluar oleh Petugas');
        cek(Product::whereKey($p->id)->whereColumn('current_stock','<=','minimum_stock')->exists(),'Peringatan saat stok sama dengan batas');
        foreach (['1.01','0','-1','0.001'] as $amount) {
            cek(harusDitolak(fn()=>$service->simpan($staff,$data('keluar',$amount)),'quantity'),'Keluar '.$amount.' ditolak');
        }
        cek(harusDitolak(fn()=>$service->simpan($staff,$data('keluar','1.00')+['supplier_id'=>$supplier->id]),'supplier_id'),'Pemasok tidak boleh diisi saat stok keluar');
        cek(number_format((float)$p->fresh()->current_stock,2,'.','') === '1.00' && $p->transactionDetails()->count()===2,'Percobaan gagal tidak mengubah stok atau detail');
        $service->simpan($staff,$data('keluar','1'));
        cek(number_format((float)$p->fresh()->current_stock,2,'.','') === '0.00','Keluar tepat sampai stok habis');
        cek($supplier->transactions()->count()===1 && StockTransaction::where('transaction_code','CS-'.strtoupper($in['ref']))->firstOrFail()->user_id==$admin->id,'Pemasok dan pencatat terhubung');
        $request = request();
        foreach ([$admin,$staff] as $account) {
            Auth::setUser($account);
            $request->setUserResolver(fn()=>$account);
            foreach (['dashboard','coffee.report','coffee.history','inv.products','coffee.users','inv.categories','inv.suppliers'] as $routeName) {
                $route = Route::getRoutes()->getByName($routeName);
                if (!$route || !in_array('auth',$route->gatherMiddleware(),true)) throw new RuntimeException("Rute tidak dilindungi: ".$routeName);
                $request->setRouteResolver(fn()=>$route);
                $forbidden = $account->role==='petugas' && in_array($routeName,['coffee.users','inv.categories','inv.suppliers'],true);
                try {
                    $response=$handler->index($request);
                    if ($forbidden || !str_contains($response->getContent(),'window.kedai =')) throw new RuntimeException("Kesalahan akses ".$routeName);
                } catch (HttpException $e) {
                    if (!$forbidden || $e->getStatusCode()!==403) throw $e;
                }
            }
            cek(true,'Tampilan dan batas akses '.$account->role);
        }
    } finally {
        while (DB::transactionLevel()>0) DB::rollBack();
    }
    cek(!Product::where('code',$name)->exists(),'Data uji dibatalkan');
    echo "COFFEESTOCK_OK".PHP_EOL;
} catch (Throwable $e) {
    fwrite(STDERR, $e->getMessage().' ('.basename($e->getFile()).' baris '.$e->getLine().')'.PHP_EOL);
    exit(1);
}
