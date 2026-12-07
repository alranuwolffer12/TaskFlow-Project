<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProjectRequest;
use App\Http\Resources\ProjectResource;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ProjectController extends Controller
{
    /**
     * Daftar semua project milik user yang login.
     */
    public function index(Request $request)
    {
        $projects = $request->user()
            ->projects()
            ->withCount('tasks')
            ->latest()
            ->get();

        return ProjectResource::collection($projects);
    }

    /**
     * Membuat project baru untuk user yang login.
     */
    public function store(ProjectRequest $request)
    {
        $project = $request->user()->projects()->create($request->validated());

        return new ProjectResource($project);
    }

    /**
     * Detail satu project.
     */
    public function show(Request $request, string $id)
    {
        $project = $request->user()->projects()->withCount('tasks')->findOrFail($id);

        return new ProjectResource($project);
    }

    /**
     * Mengubah project.
     */
    public function update(ProjectRequest $request, string $id)
    {
        $project = $request->user()->projects()->findOrFail($id);
        $project->update($request->validated());

        return new ProjectResource($project);
    }

    /**
     * Menghapus project (task di dalamnya ikut terhapus oleh foreign key cascade).
     */
    public function destroy(Request $request, string $id)
    {
        $project = $request->user()->projects()->findOrFail($id);
        $project->delete();

        return response()->noContent();
    }
}