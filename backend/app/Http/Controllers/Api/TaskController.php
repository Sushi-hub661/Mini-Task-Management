<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskActivity;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    // Record an activity
    private function recordActivity(
        Task $task,
        int $userId,
        string $action,
        string $description
    ) {
        TaskActivity::create([
            'task_id' => $task->id,
            'user_id' => $userId,
            'action' => $action,
            'description' => $description,
        ]);
    }

    // Get tasks
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Task::with([
            'creator',
            'assignee',
            'status',
            'priority',
        ]);

        if ($user->role?->name !== 'Admin') {
            $query->where('assigned_to', $user->id);
        }

        return response()->json(
            $query->latest()->paginate(10)
        );
    }

    // Create a task
    public function store(Request $request)
    {
        Gate::authorize('create', Task::class);

        $user = $request->user();
        $isAdmin = $user->role?->name === 'Admin';

        $rules = [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status_id' => ['required', 'exists:task_statuses,id'],
            'priority_id' => ['required', 'exists:task_priorities,id'],
            'due_date' => ['nullable', 'date'],
        ];

        if ($isAdmin) {
            $rules['assigned_to'] = [
                'nullable',
                'exists:users,id',
            ];
        }

        $validated = $request->validate($rules);

        $validated['created_by'] = $user->id;

        if (!$isAdmin) {
            $validated['assigned_to'] = $user->id;
        }

        $task = Task::create($validated);

        // Record task creation
        $this->recordActivity(
            $task,
            $user->id,
            'Task Created',
            "{$user->name} created this task."
        );

        // Record task assignment
        if ($task->assigned_to) {
            $assignee = User::find($task->assigned_to);

            $this->recordActivity(
                $task,
                $user->id,
                'Task Assigned',
                "Task assigned to {$assignee->name}."
            );
        }

        return response()->json([
            'message' => 'Task created successfully.',
            'task' => $task->load([
                'creator',
                'assignee',
                'status',
                'priority',
            ]),
        ], 201);
    }

    // Get one task
    public function show(Task $task)
    {
        Gate::authorize('view', $task);

        return response()->json([
            'task' => $task->load([
                'creator',
                'assignee',
                'status',
                'priority',
                'activities.user',
            ]),
        ]);
    }

    // Update a task
    public function update(Request $request, Task $task)
    {
        Gate::authorize('update', $task);

        $user = $request->user();
        $isAdmin = $user->role?->name === 'Admin';

        $rules = [
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'status_id' => [
                'sometimes',
                'required',
                'exists:task_statuses,id',
            ],
            'priority_id' => [
                'sometimes',
                'required',
                'exists:task_priorities,id',
            ],
            'due_date' => ['sometimes', 'nullable', 'date'],
        ];

        if ($isAdmin) {
            $rules['assigned_to'] = [
                'sometimes',
                'nullable',
                'exists:users,id',
            ];
        }

        $validated = $request->validate($rules);

        // Save the old values before updating
        $oldStatusId = (int) $task->status_id;
        $oldStatus = $task->status?->name ?? 'Unknown';

        $oldAssigneeId = $task->assigned_to;
        $oldAssignee = $task->assignee?->name ?? 'Unassigned';

        $task->update($validated);

        // Record status change
        if (
            array_key_exists('status_id', $validated) &&
            (int) $validated['status_id'] !== $oldStatusId
        ) {
            $newStatus = $task->status()->first()?->name ?? 'Unknown';

            $this->recordActivity(
                $task,
                $user->id,
                'Status Changed',
                "Status changed from {$oldStatus} to {$newStatus}."
            );
        }

        // Record assignment change
        if (
            array_key_exists('assigned_to', $validated) &&
            $validated['assigned_to'] != $oldAssigneeId
        ) {
            $newAssignee = $task->assignee?->name ?? 'Unassigned';

            $this->recordActivity(
                $task,
                $user->id,
                'Task Assigned',
                "Assignment changed from {$oldAssignee} to {$newAssignee}."
            );
        }

        // Record other task information changes
        $otherChanges = array_intersect(
            array_keys($validated),
            ['title', 'description', 'priority_id', 'due_date']
        );

        if (!empty($otherChanges)) {
            $this->recordActivity(
                $task,
                $user->id,
                'Task Updated',
                "{$user->name} updated task information."
            );
        }

        return response()->json([
            'message' => 'Task updated successfully.',
            'task' => $task->fresh()->load([
                'creator',
                'assignee',
                'status',
                'priority',
            ]),
        ]);
    }

    // Delete a task
    public function destroy(Task $task)
    {
        Gate::authorize('delete', $task);

        $task->delete();

        return response()->json([
            'message' => 'Task deleted successfully.',
        ]);
    }
}
