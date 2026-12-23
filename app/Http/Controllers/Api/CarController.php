<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCarRequest;
use App\Models\Car;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CarController extends Controller
{
    public function index(Request $request)
    {
        $query = Car::query()->with('manufacturer');

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where('model', 'like', '%' . $search . '%');
        }

        if ($request->filled('manufacturer_id')) {
            $query->where('manufacturer_id', (int) $request->input('manufacturer_id'));
        }

        if ($request->filled('dealer_id')) {
            $dealerId = (int) $request->input('dealer_id');
            $query->whereHas('manufacturer.dealers', function ($q) use ($dealerId) {
                $q->where('dealers.id', $dealerId);
            });
        }

        if ($request->filled('fuel_type')) {
            $query->where('fuel_type', (string) $request->input('fuel_type'));
        }

        if ($request->filled('color')) {
            $query->whereRaw('LOWER(color) = ?', [mb_strtolower((string) $request->input('color'))]);
        }

        $perPage = min(max((int) $request->input('per_page', 50), 1), 200);

        return $query->orderByDesc('id')->paginate($perPage);
    }

    public function store(StoreCarRequest $request): JsonResponse
    {
        $car = Car::create($request->validated());
        $car->load(['manufacturer']);

        return response()->json($car, 201);
    }

    public function show(Car $car): JsonResponse
    {
        $car->load(['manufacturer']);

        return response()->json($car);
    }

    public function update(StoreCarRequest $request, Car $car): JsonResponse
    {
        $validated = $request->validate([
            'manufacturer_id' => ['sometimes', 'integer', 'exists:manufacturers,id'],
            'model' => ['sometimes', 'string', 'max:255'],
            'year' => ['sometimes', 'integer', 'min:1900', 'max:2100'],
            'size' => ['nullable', 'integer', 'min:1'],
            'color' => ['nullable', 'string', 'max:255'],
            'fuel_type' => ['nullable', 'string', 'max:255'],
            'price' => ['sometimes', 'numeric', 'min:0'],
        ]);

        $car->update($validated);
        $car->load(['manufacturer']);

        return response()->json($car);
    }

    public function destroy(Car $car): JsonResponse
    {
        $car->delete();

        return response()->json(null, 204);
    }
}
