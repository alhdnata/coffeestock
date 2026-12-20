<?php

namespace App\Http\Controllers;

use App\Models\{Category, Product, StockTransaction, Supplier, User};
use Illuminate\Http\Request;

class KedaiController extends Controller
{
    private const PAGES = [
        'ringkas' => 'dashboard',
        'bahan' => 'inv.products',
        'kategori' => 'inv.categories',
        'transaksi' => 'coffee.history',
        'laporan' => 'coffee.report',
        'pengguna' => 'coffee.users',
        'pemasok' => 'inv.suppliers',
    ];

    public function index(Request $request)
    {
        $me = $request->user();
        $admin = $me->role === 'admin';
        $page = array_search($request->route()->getName(), self::PAGES, true);
        abort_if($page === false, 404);
        abort_unless($admin || ($me->role === 'petugas' &&
            in_array($page, ['ringkas', 'bahan', 'transaksi', 'laporan'], true)), 403);

        $fields = ['id', 'code', 'name', 'category_id', 'unit', 'minimum_stock', 'current_stock'];
        if ($admin) $fields[] = 'purchase_price';
        $urls = ['logout' => route('logout')];
        foreach (self::PAGES as $name => $route) $urls[$name] = route($route);

        $state = [
            'me' => $me->only(['name', 'role']),
            'today' => now('Asia/Jakarta')->toDateString(),
            'url' => $urls,
            'page' => $page,
            'csrf' => csrf_token(),
            'cup' => asset('kedai/cangkir.svg'),
            'items' => Product::orderBy('name')->get($fields),
            'categories' => Category::orderBy('name')->get($admin ? ['id','name','description'] : ['id','name']),
            'suppliers' => Supplier::orderBy('name')->get($admin ? ['id','name','phone','address'] : ['id','name']),
            'users' => $page === 'pengguna' ? User::orderBy('name')->get(['id','name','email','role']) : [],
            'log' => in_array($page, ['ringkas','transaksi'], true) ? $this->history($page) : [],
            'flash' => session('status'),
            'error' => session('errors')?->first(),
            'old' => collect(session()->getOldInput())->only([
                '_form','_id','category_id','code','name','unit','minimum_stock','purchase_price',
                'description','phone','address','quantity','notes','product_id','supplier_id',
            ])->filter(fn($value) => is_scalar($value))->all(),
        ];

        return response()->view('coffee.kedai', compact('state'))->header('Cache-Control', 'private, no-store');
    }

    private function history(string $page): array
    {
        $query = StockTransaction::with(['details.product:id,name,unit', 'supplier:id,name', 'user:id,name'])
            ->latest('transaction_date')->latest('id');
        if ($page === 'ringkas') {
            $recent = StockTransaction::latest('transaction_date')->latest('id')->limit(5)->pluck('id');
            $query->where(function ($q) use ($recent) {
                $q->where('transaction_date','>=',now('Asia/Jakarta')->subDays(6)->toDateString())
                    ->orWhereIn('id',$recent);
            });
        }
        $rows = [];
        foreach ($query->get() as $trx) {
            foreach ($trx->details as $line) {
                $rows[] = [
                    'id' => $line->id,
                    'transaction_code' => $trx->transaction_code,
                    'transaction_date' => $trx->transaction_date->format('Y-m-d'),
                    'time' => $trx->created_at?->timezone('Asia/Jakarta')->format('H.i') ?? '-',
                    'name' => $line->product?->name ?? 'Bahan',
                    'type' => $trx->type,
                    'unit' => $line->product?->unit,
                    'quantity' => $line->quantity,
                    'supplier' => $trx->supplier?->name,
                    'user' => $trx->user?->name,
                    'notes' => $trx->notes,
                ];
            }
        }
        return $rows;
    }
}
