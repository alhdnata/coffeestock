<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\StockTransaction;
use App\Models\Supplier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoffeeStockFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_user_can_log_in(): void
    {
        $user = User::factory()->create(['email' => 'petugas@example.test']);

        $this->post('/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->assertRedirect(route('dashboard'));

        $this->assertAuthenticatedAs($user);
    }

    public function test_invalid_password_is_rejected(): void
    {
        $user = User::factory()->create(['email' => 'petugas@example.test']);

        $this->from('/login')->post('/login', [
            'email' => $user->email,
            'password' => 'not-the-password',
        ])->assertRedirect('/login')->assertSessionHasErrors('email');

        $this->assertGuest();
    }

    public function test_admin_can_create_product_but_petugas_cannot_open_admin_pages(): void
    {
        $admin = $this->userWithRole('admin');
        $category = Category::create(['name' => 'Biji kopi']);

        $this->actingAs($admin)->post('/bahan', [
            'category_id' => $category->id,
            'code' => 'BEAN-001',
            'name' => 'Arabika',
            'unit' => 'kg',
            'minimum_stock' => '2.00',
            'purchase_price' => '125000.00',
        ])->assertRedirect(route('inv.products'));

        $product = Product::where('code', 'BEAN-001')->firstOrFail();
        $this->assertSame(0.0, (float) $product->current_stock);

        $staff = $this->userWithRole('petugas');
        $this->actingAs($staff)->get('/kategori')->assertForbidden();
        $this->actingAs($staff)->post('/bahan', [
            'category_id' => $category->id,
            'code' => 'BEAN-002',
            'name' => 'Robusta',
            'unit' => 'kg',
            'minimum_stock' => '1',
            'purchase_price' => '90000',
        ])->assertForbidden();

        $this->assertDatabaseMissing('products', ['code' => 'BEAN-002']);
    }

    public function test_petugas_can_record_stock_in_and_stock_out(): void
    {
        $staff = $this->userWithRole('petugas');
        $product = $this->productWithStock('0.00');
        $supplier = Supplier::create(['name' => 'Pemasok Uji']);

        $this->actingAs($staff)->from('/transaksi')->post('/transaksi', [
            'product_id' => $product->id,
            'unit' => $product->unit,
            'type' => 'masuk',
            'quantity' => '3.25',
            'supplier_id' => $supplier->id,
            'ref' => 'aaaaaaaaaaaaaaaaaaaaaaaa',
        ])->assertRedirect(route('dashboard'));

        $this->assertSame('3.25', number_format((float) $product->fresh()->current_stock, 2, '.', ''));
        $this->assertDatabaseHas('stock_transactions', [
            'transaction_code' => 'CS-AAAAAAAAAAAAAAAAAAAAAAAA',
            'type' => 'masuk',
            'user_id' => $staff->id,
            'supplier_id' => $supplier->id,
        ]);

        $this->actingAs($staff)->from('/transaksi')->post('/transaksi', [
            'product_id' => $product->id,
            'unit' => $product->unit,
            'type' => 'keluar',
            'quantity' => '1.25',
            'ref' => 'bbbbbbbbbbbbbbbbbbbbbbbb',
        ])->assertRedirect(route('dashboard'));

        $this->assertSame('2.00', number_format((float) $product->fresh()->current_stock, 2, '.', ''));
        $this->assertSame(2, StockTransaction::count());
        $this->assertDatabaseCount('stock_transaction_details', 2);
    }

    public function test_duplicate_transaction_reference_is_rejected(): void
    {
        $staff = $this->userWithRole('petugas');
        $product = $this->productWithStock('0.00');
        $payload = [
            'product_id' => $product->id,
            'unit' => $product->unit,
            'type' => 'masuk',
            'quantity' => '1.00',
            'ref' => 'cccccccccccccccccccccccc',
        ];

        $this->actingAs($staff)->post('/transaksi', $payload)->assertRedirect(route('dashboard'));
        $this->from('/transaksi')->post('/transaksi', $payload)
            ->assertRedirect('/transaksi')->assertSessionHasErrors('ref');

        $this->assertSame('1.00', number_format((float) $product->fresh()->current_stock, 2, '.', ''));
        $this->assertSame(1, StockTransaction::count());
    }

    public function test_stock_cannot_become_negative(): void
    {
        $staff = $this->userWithRole('petugas');
        $product = $this->productWithStock('1.00');

        $this->actingAs($staff)->from('/transaksi')->post('/transaksi', [
            'product_id' => $product->id,
            'unit' => $product->unit,
            'type' => 'keluar',
            'quantity' => '1.01',
            'ref' => 'dddddddddddddddddddddddd',
        ])->assertRedirect('/transaksi')->assertSessionHasErrors('quantity');

        $this->assertSame('1.00', number_format((float) $product->fresh()->current_stock, 2, '.', ''));
        $this->assertSame(0, StockTransaction::count());
        $this->assertDatabaseCount('stock_transaction_details', 0);
    }

    public function test_invalid_transaction_quantities_are_rejected(): void
    {
        $staff = $this->userWithRole('petugas');
        $product = $this->productWithStock('0.00');

        foreach (['0', '-1', '0.001'] as $index => $quantity) {
            $this->actingAs($staff)->from('/transaksi')->post('/transaksi', [
                'product_id' => $product->id,
                'unit' => $product->unit,
                'type' => 'masuk',
                'quantity' => $quantity,
                'ref' => str_repeat(dechex($index + 1), 24),
            ])->assertRedirect('/transaksi')->assertSessionHasErrors('quantity');
        }

        $this->assertSame('0.00', number_format((float) $product->fresh()->current_stock, 2, '.', ''));
        $this->assertSame(0, StockTransaction::count());
    }

    private function userWithRole(string $role): User
    {
        $user = User::factory()->create();
        $user->forceFill(['role' => $role])->save();

        return $user;
    }

    private function productWithStock(string $stock): Product
    {
        $category = Category::create(['name' => 'Kategori Uji '.uniqid()]);
        $product = Product::create([
            'category_id' => $category->id,
            'code' => 'TEST-'.strtoupper(bin2hex(random_bytes(5))),
            'name' => 'Bahan Uji',
            'unit' => 'kg',
            'minimum_stock' => '0.50',
            'purchase_price' => '10000.00',
        ]);
        $product->forceFill(['current_stock' => $stock])->save();

        return $product;
    }
}
