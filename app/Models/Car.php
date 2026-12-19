<?php

namespace App\Models;
namespace App\Enums;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Car extends Model
{
    use HasFactory;

    protected $fillable = [
        'manufacturer_id',
        'dealer_id',
        'model',
        'year',
        'size',
        'color',
        'fuel_type',
        'price',
    ];

    protected function casts(): array
    {
        return [
            'fuel_type' => FuelType::class,
        ];
    }

    public function manufacturer(): BelongsTo
    {
        return $this->belongsTo(Manufacturer::class);
    }

    public function dealer(): BelongsTo
    {
        return $this->belongsTo(Dealer::class);
    }
}
