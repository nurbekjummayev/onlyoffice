<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Document extends Model
{
    protected $fillable = [
        'title',
        'content',
        'content_path',
        'unique_id',
        'pin',
        'deadline',
        'status',
    ];

    protected $casts = [
        'deadline' => 'datetime',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($document) {
            if (empty($document->unique_id)) {
                $document->unique_id = Str::uuid();
            }
            if (empty($document->pin)) {
                $document->pin = Str::random(12);
            }
        });
    }

    public function signers(): HasMany
    {
        return $this->hasMany(Signer::class);
    }

    public function getPublicUrlAttribute(): string
    {
        return url("/hujjat?pin={$this->pin}&id={$this->unique_id}");
    }

    public function isExpired(): bool
    {
        return now()->isAfter($this->deadline);
    }

    public function isFullySigned(): bool
    {
        return $this->signers()->where('status', '!=', 'signed')->doesntExist();
    }
}
