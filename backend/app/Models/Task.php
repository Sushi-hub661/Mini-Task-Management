<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = [
        'title',
        'description',
        'created_by',
        'assigned_to',
        'status_id',
        'priority_id',
        'due_date',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
        ];
    }

    // User who created the task
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // User assigned to the task
    public function assignee()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    // Task status
    public function status()
    {
        return $this->belongsTo(TaskStatus::class);
    }

    // Task priority
    public function priority()
    {
        return $this->belongsTo(TaskPriority::class);
    }

    public function activities()
    {
        return $this->hasMany(TaskActivity::class)
            ->latest();
    }
}