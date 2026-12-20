<?php

namespace App\Http\Controllers;

use App\Models\{Product, Category, StockTransaction, User};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class CoffeeController extends Controller
{
    public function home()
    {
        return redirect()->route(Auth::check() ? 'dashboard' : 'login');
    }

    public function form()
    {
        return Auth::check() ? redirect()->route('dashboard') : view('coffee.login');
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'max:255'],
        ]);
        if (!Auth::attempt($credentials + ['role' => ['admin', 'petugas']])) {
            return back()->withErrors(['email' => 'Email atau kata sandi salah.'])->onlyInput('email');
        }
        $request->session()->regenerate();
        return redirect()->route('dashboard');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login');
    }

    public function dashboard(Request $request)
    {
        abort_unless(in_array($request->user()->role, ['admin', 'petugas'], true), 403);
        $low = Product::whereColumn('current_stock', '<=', 'minimum_stock');
        return view('coffee.dashboard', [
            'total' => Product::count(),
            'categories' => Category::count(),
            'lowCount' => (clone $low)->count(),
            'lowItems' => $low->orderBy('name')->get(),
            'items' => Product::with('category')->orderBy('name')->get(),
            'recent' => StockTransaction::with('user')->latest('transaction_date')->latest('id')->limit(8)->get(),
        ]);
    }

    public function users(Request $request)
    {
        abort_unless($request->user()->role === 'admin', 403);
        return view('coffee.users', ['users' => User::orderBy('name')->get(['name','email','role'])]);
    }
}