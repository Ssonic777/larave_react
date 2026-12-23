<?php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CarController;
use App\Http\Controllers\Api\DealerController;
use App\Http\Controllers\Api\ManufacturerController;

Route::apiResource('cars', CarController::class);
Route::apiResource('manufacturers', ManufacturerController::class);
Route::apiResource('dealers', DealerController::class);
Route::get('/health', fn () => response()->json(['ok' => true]));
