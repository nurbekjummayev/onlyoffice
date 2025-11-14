<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Signer extends Model
{
    protected $fillable = [
        'document_id',
        'identifier',
        'identifier_type',
        'status',
        'signed_at',
        'signature_data',
    ];

    protected $casts = [
        'signed_at' => 'datetime',
    ];

    public function document(): BelongsTo
    {
        return $this->belongsTo(Document::class);
    }

    public function isSigned(): bool
    {
        return $this->status === 'signed';
    }
}
