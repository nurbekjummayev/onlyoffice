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
        Schema::create('signers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('document_id')->constrained()->cascadeOnDelete();
            $table->string('identifier'); // PINFL or INN
            $table->enum('identifier_type', ['pinfl', 'inn']);
            $table->enum('status', ['pending', 'signed', 'rejected'])->default('pending');
            $table->dateTime('signed_at')->nullable();
            $table->text('signature_data')->nullable(); // ERI signature data
            $table->timestamps();

            $table->index(['document_id', 'identifier']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('signers');
    }
};
