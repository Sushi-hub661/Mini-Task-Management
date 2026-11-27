<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TaskStatus extends Model
{
    protected $fillable = [
        'name',
    ];

    // A status can have many tasks
    public function tasks()
    {
        return $this->hasMany(Task::class, 'status_id');
    }
}