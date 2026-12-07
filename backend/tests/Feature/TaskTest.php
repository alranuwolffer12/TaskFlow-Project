<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TaskTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_hanya_melihat_task_miliknya(): void
    {
        $user = User::factory()->create();
        $projectSaya = Project::factory()->create(['user_id' => $user->id]);
        Task::factory()->create(['project_id' => $projectSaya->id, 'title' => 'Task Saya']);
        Task::factory()->create(['title' => 'Task Orang Lain']);

        Sanctum::actingAs($user);

        $this->getJson('/api/tasks')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment(['title' => 'Task Saya'])
            ->assertJsonMissing(['title' => 'Task Orang Lain']);
    }

    public function test_user_bisa_membuat_task(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        Sanctum::actingAs($user);

        $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Task Baru',
            'priority' => 'high',
            'status' => 'todo',
            'due_date' => '2026-12-31',
        ])->assertCreated()->assertJsonPath('data.title', 'Task Baru');

        $this->assertDatabaseHas('tasks', ['title' => 'Task Baru', 'project_id' => $project->id]);
    }

    public function test_task_menolak_prioritas_dan_status_tidak_valid(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        Sanctum::actingAs($user);

        $this->postJson('/api/tasks', [
            'project_id' => $project->id,
            'title' => 'Task',
            'priority' => 'urgent',
            'status' => 'selesai',
        ])->assertUnprocessable()->assertJsonValidationErrors(['priority', 'status']);
    }

    public function test_user_tidak_bisa_membuat_task_di_project_orang_lain(): void
    {
        $user = User::factory()->create();
        $projectOrangLain = Project::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/tasks', [
            'project_id' => $projectOrangLain->id,
            'title' => 'Menyusup',
            'priority' => 'low',
            'status' => 'todo',
        ])->assertUnprocessable()->assertJsonValidationErrors(['project_id']);

        $this->assertDatabaseMissing('tasks', ['title' => 'Menyusup']);
    }

    public function test_user_bisa_mengubah_status_task_miliknya(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        $task = Task::factory()->create(['project_id' => $project->id, 'status' => 'todo']);
        Sanctum::actingAs($user);

        $this->putJson("/api/tasks/{$task->id}", [
            'project_id' => $project->id,
            'title' => $task->title,
            'priority' => 'medium',
            'status' => 'completed',
        ])->assertOk()->assertJsonPath('data.status', 'completed');
    }

    public function test_user_bisa_menghapus_task_miliknya(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);
        Sanctum::actingAs($user);

        $this->deleteJson("/api/tasks/{$task->id}")->assertNoContent();
        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
    }

    public function test_user_tidak_bisa_mengakses_task_orang_lain(): void
    {
        $user = User::factory()->create();
        $taskOrangLain = Task::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson("/api/tasks/{$taskOrangLain->id}")->assertNotFound();
        $this->deleteJson("/api/tasks/{$taskOrangLain->id}")->assertNotFound();

        $this->assertDatabaseHas('tasks', ['id' => $taskOrangLain->id]);
    }

    public function test_filter_status_bekerja(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        Task::factory()->create(['project_id' => $project->id, 'status' => 'todo']);
        Task::factory()->create(['project_id' => $project->id, 'status' => 'completed']);
        Sanctum::actingAs($user);

        $this->getJson('/api/tasks?status=completed')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'completed');
    }

    public function test_menghapus_project_ikut_menghapus_task(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        $task = Task::factory()->create(['project_id' => $project->id]);
        Sanctum::actingAs($user);

        $this->deleteJson("/api/projects/{$project->id}")->assertNoContent();
        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
    }
}