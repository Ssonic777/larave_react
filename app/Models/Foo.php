<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Foo newModelQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Foo newQuery()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Foo query()
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Foo whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Foo whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder<static>|Foo whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class Foo extends Model
{
    //
}
