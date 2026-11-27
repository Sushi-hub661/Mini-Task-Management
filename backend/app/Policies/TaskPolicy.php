<?php

namespace App\Policies;

use App\Models\Task;
use App\Models\User;

class TaskPolicy
{
    // Admin can view all tasks.
    // Members can view only their assigned tasks.
    public function view(User $user, Task $task): bool
    {
        if ($user->role?->name === 'Admin') {
            return true;
        }

        return $task->assigned_to === $user->id;
    }

    // Any authenticated user can create tasks.
    public function create(User $user): bool
    {
        return true;
    }

    // Admin can update any task.
    // Members can update only their assigned tasks.
    public function update(User $user, Task $task): bool
    {
        if ($user->role?->name === 'Admin') {
            return true;
        }

        return $task->assigned_to === $user->id;
    }

    // Only Admin can delete tasks.
    public function delete(User $user, Task $task): bool
    {
        return $user->role?->name === 'Admin';
    }
}