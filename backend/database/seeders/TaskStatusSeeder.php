<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\TaskStatus;

class TaskStatusSeeder extends Seeder
{
    public function run(): void
    {
        TaskStatus::firstOrCreate([
            'name' => 'Planning',
        ]);

        TaskStatus::firstOrCreate([
            'name' => 'Doing',
        ]);

        TaskStatus::firstOrCreate([
            'name' => 'Done',
        ]);
    }
}