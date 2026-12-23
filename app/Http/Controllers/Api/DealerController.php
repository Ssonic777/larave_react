<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDealerRequest;
use App\Models\Dealer;
use DB;
use Illuminate\Http\JsonResponse;

class DealerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json(
            Dealer::query()
                ->with('manufacturers:id,name')
                ->orderBy('name')->get()
        );
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreDealerRequest $request): JsonResponse
    {
        $data = $request->validated();

        $dealer = DB::transaction(function () use ($data) {
            $dealer = Dealer::create($data);
            $dealer->manufacturers()->sync($data['manufacturer_ids'] ?? []);

            return $dealer;
        });

        return response()->json($dealer->load('manufacturers'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Dealer $dealer): JsonResponse
    {
        return response()->json($dealer);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(StoreDealerRequest $request, Dealer $dealer): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'city' => ['sometimes', 'string', 'max:255'],
            'country' => ['sometimes', 'string', 'max:255'],
            'cars_count' => ['sometimes', 'integer', 'min:0'],
            'staff_count' => ['sometimes', 'integer', 'min:0'],
            'manufacturer_ids' => ['required', 'array', 'min:1'],
            'manufacturer_ids.*' => ['integer', 'distinct', 'exists:manufacturers,id'],
        ]);

        DB::transaction(function () use ($dealer, $validated) {
            $dealer->update($validated);
            $dealer->manufacturers()->sync($validated['manufacturer_ids']);
        });

        return response()->json($dealer->load('manufacturers:id,name'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Dealer $dealer): JsonResponse
    {
        $dealer->delete();

        return response()->json(null, 204);
    }
}
