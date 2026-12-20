@extends('coffee.layout')
@section('title', 'Pengguna')
@section('content')
<small>KHUSUS ADMIN</small>
<h1>Pengguna</h1>
<section><table><thead><tr><th>Nama</th><th>Email</th><th>Peran</th></tr></thead><tbody>
@foreach($users as $person)
<tr><td>{{ $person->name }}</td><td>{{ $person->email }}</td><td>{{ ucfirst($person->role) }}</td></tr>
@endforeach
</tbody></table></section>
@endsection