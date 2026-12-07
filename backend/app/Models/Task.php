<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    use HasFactory;

    /**
     * Kolom yang boleh diisi lewat create() atau update().
     */
    protected $fillable = [
        'project_id',
        'title',
        'description',
        'priority',
        'status',
        'due_date',
    ];

    /**
     * Konversi tipe data otomatis.
     * due_date akan menjadi objek tanggal (Carbon), bukan teks biasa.
     */
    protected function casts(): array
    {
        return [
            'due_date' => 'date',
        ];
    }

    /**
     * Relasi: task dimiliki oleh satu project.
     */
    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }
}