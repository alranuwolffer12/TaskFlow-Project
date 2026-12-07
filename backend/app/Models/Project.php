<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Project extends Model
{
    use HasFactory;

    /**
     * Kolom yang boleh diisi lewat create() atau update().
     */
    protected $fillable = [
        'user_id',
        'name',
        'description',
    ];

    /**
     * Relasi: project dimiliki oleh satu user.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relasi: satu project memiliki banyak task.
     */
    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }
}