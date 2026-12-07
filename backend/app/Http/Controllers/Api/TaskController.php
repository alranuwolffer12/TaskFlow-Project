<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\TaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Query dasar: hanya task dari project milik user yang login.
     */
    private function userTasks(Request $request): Builder
    {
        return Task::query()->whereHas(
            'project',
            fn (Builder $query) => $query->where('user_id', $request->user()->id)
        );
    }

    /**
     * Daftar task milik user. Bisa difilter: ?project_id=1&status=todo
     */
    public function index(Request $request)
    {
        $tasks = $this->userTasks($request)
            ->with('project:id,name')
            ->when($request->query('project_id'), fn (Builder $q, $value) => $q->where('project_id', $value))
            ->when($request->query('status'), fn (Builder $q, $value) => $q->where('status', $value))
            ->latest()
            ->get();

        return TaskResource::collection($tasks);
    }

    /**
     * Membuat task baru.
     */
    public function store(TaskRequest $request)
    {
        $task = Task::create($request->validated());

        return new TaskResource($task->load('project:id,name'));
    }

    /**
     * Detail satu task.
     */
    public function show(Request $request, string $id)
    {
        $task = $this->userTasks($request)->with('project:id,name')->findOrFail($id);

        return new TaskResource($task);
    }

    /**
     * Mengubah task.
     */
    public function update(TaskRequest $request, string $id)
    {
        $task = $this->userTasks($request)->findOrFail($id);
        $task->update($request->validated());

        return new TaskResource($task->load('project:id,name'));
    }

    /**
     * Menghapus task.
     */
    public function destroy(Request $request, string $id)
    {
        $task = $this->userTasks($request)->findOrFail($id);
        $task->delete();

        return response()->noContent();
    }
}