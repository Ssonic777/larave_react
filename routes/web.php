<?php

use Illuminate\Support\Facades\Route;

Route::view('/cars', 'cars');
Route::get('/', function () {
    return view('welcome');
});

