<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('content_path')->nullable();
            $table->uuid('unique_id')->unique();
            $table->string('pin', 20)->unique();
            $table->dateTime('deadline');
            $table->enum('status', ['draft', 'pending', 'completed', 'expired'])->default('draft');
            $table->timestamps();

            $table->index(['unique_id', 'pin']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('documents');
    }
};
