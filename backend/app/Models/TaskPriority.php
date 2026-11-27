<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TaskPriority extends Model
{
    protected $fillable = [
        'name',
    ];

    // A priority can belong to many tasks
    public function tasks()
    {
        return $this->hasMany(Task::class, 'priority_id');
    }
}