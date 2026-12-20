<?php
namespace App\Http\Controllers;

use App\Models\{Category, Product};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\{Rule, ValidationException};

class InventarisController extends Controller
{
    private function admin()
    {
        abort_unless(auth()->user()?->role === 'admin', 403);
    }

    public function saveCategory(Request $request, ?Category $category = null)
    {
        $this->admin();
        $category ??= new Category();
        $data = $request->validate([
            'name'=>['required','string','max:100',Rule::unique('categories','name')->ignore($category->id)],
            'description'=>'nullable|string|max:500'
        ], ['name.unique'=>'Nama kategori sudah digunakan.']);
        $category->fill($data)->save();
        return redirect()->route('inv.categories')->with('status','Kategori tersimpan.');
    }

    public function deleteCategory(Category $category)
    {
        $this->admin();
        DB::transaction(function () use ($category) {
            $row = Category::lockForUpdate()->findOrFail($category->id);
            if ($row->products()->exists()) {
                throw ValidationException::withMessages(['category'=>'Pindahkan bahan ke kategori lain sebelum menghapus kategori ini.']);
            }
            $row->delete();
        });
        return redirect()->route('inv.categories')->with('status','Kategori dihapus.');
    }

    public function saveProduct(Request $request, ?Product $product = null)
    {
        $this->admin();
        $product ??= new Product();
        $amount = ['required','numeric','min:0','regex:/^[0-9]{1,10}([.][0-9]{1,2})?$/'];
        $data = $request->validate([
            'category_id'=>'required|integer|exists:categories,id',
            'code'=>['required','string','max:40',Rule::unique('products','code')->ignore($product->id)],
            'name'=>'required|string|max:120',
            'unit'=>'required|string|max:25',
            'minimum_stock'=>$amount,
            'purchase_price'=>$amount
        ], ['code.unique'=>'Kode bahan sudah digunakan.', '*.regex'=>'Gunakan angka dengan maksimal dua digit desimal.']);
        DB::transaction(function () use ($product,$data) {
            Category::lockForUpdate()->findOrFail($data['category_id']);
            $row = $product->exists ? Product::lockForUpdate()->findOrFail($product->id) : $product;
            if ($row->exists && $row->unit !== $data['unit'] && ((float)$row->current_stock !== 0.0 || $row->transactionDetails()->exists())) {
                throw ValidationException::withMessages(['unit'=>'Satuan terkunci karena sudah ada stok atau riwayat transaksi.']);
            }
            $row->fill($data)->save();
        });
        return redirect()->route('inv.products')->with('status','Bahan baku tersimpan.');
    }

    public function deleteProduct(Product $product)
    {
        $this->admin();
        DB::transaction(function () use ($product) {
            $row = Product::lockForUpdate()->findOrFail($product->id);
            if ((float)$row->current_stock !== 0.0 || $row->transactionDetails()->exists()) {
                throw ValidationException::withMessages(['product'=>'Bahan dengan stok atau riwayat transaksi tidak dapat dihapus.']);
            }
            $row->delete();
        });
        return redirect()->route('inv.products')->with('status','Bahan dihapus.');
    }
}
