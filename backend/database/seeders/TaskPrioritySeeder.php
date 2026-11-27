<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TaskPriority;

class TaskPrioritySeeder extends Seeder
{
    public function run(): void
    {
        TaskPriority::firstOrCreate([
            'name' => 'Low',
        ]);

        TaskPriority::firstOrCreate([
            'name' => 'Medium',
        ]);

        TaskPriority::firstOrCreate([
            'name' => 'High',
        ]);
    }
}