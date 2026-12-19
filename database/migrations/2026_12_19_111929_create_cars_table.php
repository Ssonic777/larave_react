<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cars', function (Blueprint $table) {
            $table->id();
            $table->foreignId('manufacturer_id')
                ->constrained('manufacturers')
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->foreignId('dealer_id')
                ->nullable()
                ->constrained('dealers')
                ->cascadeOnUpdate()
                ->nullOnDelete();
            $table->string('model');
            $table->unsignedSmallInteger('year');
            $table->unsignedInteger('size');
            $table->string('color', 50)->default('white');
            $table->enum('fuel_type', ['petrol', 'diesel', 'electric']);
            $table->decimal('price', 12, 2);
            $table->timestamps();

            $table->index(['manufacturer_id', 'dealer_id']);
            $table->index(['size', 'color', 'fuel_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cars');
    }
};
