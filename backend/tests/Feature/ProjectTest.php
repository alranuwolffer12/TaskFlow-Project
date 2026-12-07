<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProjectTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_hanya_melihat_project_miliknya(): void
    {
        $user = User::factory()->create();
        $orangLain = User::factory()->create();

        Project::factory()->create(['user_id' => $user->id, 'name' => 'Milik Saya']);
        Project::factory()->create(['user_id' => $orangLain->id, 'name' => 'Milik Orang Lain']);

        Sanctum::actingAs($user);

        $this->getJson('/api/projects')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonFragment(['name' => 'Milik Saya'])
            ->assertJsonMissing(['name' => 'Milik Orang Lain']);
    }

    public function test_user_bisa_membuat_project(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->postJson('/api/projects', ['name' => 'Project Baru', 'description' => 'Isi'])
            ->assertCreated()
            ->assertJsonPath('data.name', 'Project Baru');

        $this->assertDatabaseHas('projects', ['name' => 'Project Baru', 'user_id' => $user->id]);
    }

    public function test_project_wajib_punya_nama(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/projects', ['name' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name']);
    }

    public function test_user_bisa_mengubah_project_miliknya(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        Sanctum::actingAs($user);

        $this->putJson("/api/projects/{$project->id}", ['name' => 'Nama Baru'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Nama Baru');
    }

    public function test_user_bisa_menghapus_project_miliknya(): void
    {
        $user = User::factory()->create();
        $project = Project::factory()->create(['user_id' => $user->id]);
        Sanctum::actingAs($user);

        $this->deleteJson("/api/projects/{$project->id}")->assertNoContent();
        $this->assertDatabaseMissing('projects', ['id' => $project->id]);
    }

    public function test_user_tidak_bisa_mengakses_project_orang_lain(): void
    {
        $user = User::factory()->create();
        $projectOrangLain = Project::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson("/api/projects/{$projectOrangLain->id}")->assertNotFound();
        $this->putJson("/api/projects/{$projectOrangLain->id}", ['name' => 'Diretas'])->assertNotFound();
        $this->deleteJson("/api/projects/{$projectOrangLain->id}")->assertNotFound();

        $this->assertDatabaseHas('projects', ['id' => $projectOrangLain->id]);
    }
}