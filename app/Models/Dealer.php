<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $name
 * @property string $city
 * @property string $country
 * @property-read int|null $cars_count
 * @property int $staff_count
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Car> $cars
 * @property-read \Illuminate\Database\Eloquent\Collection<int, \App\Models\Manufacturer> $manufacturers
 * @property-read int|null $manufacturers_count
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereCarsCount($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereCity($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereCountry($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereName($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereStaffCount($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Dealer whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class Dealer extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'city',
        'country',
        'cars_count',
        'staff_count',
    ];

    protected function casts(): array
    {
        return [
            'cars_count' => 'integer',
            'staff_count' => 'integer',
        ];
    }

    public function manufacturers(): BelongsToMany
    {
        return $this->belongsToMany(Manufacturer::class)->withTimestamps();
    }

    public function cars(): HasMany
    {
        return $this->hasMany(Car::class);
    }
}
