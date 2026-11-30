<?php

namespace Tests\Feature;

use App\Models\Todo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TodoApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_loads_without_authentication(): void
    {
        $this->get('/')->assertOk();
    }

    public function test_it_lists_all_todos(): void
    {
        Todo::factory()->count(2)->create();
        Todo::factory()->completed()->create();

        $this->getJson('/api/todos')
            ->assertOk()
            ->assertJsonCount(3, 'data')
            ->assertJsonStructure([
                'data' => [['id', 'title', 'description', 'is_completed', 'created_at', 'updated_at']],
            ]);
    }

    public function test_it_creates_a_todo(): void
    {
        $this->postJson('/api/todos', [
            'title' => 'Buy milk',
            'description' => 'Two liters',
        ])
            ->assertCreated()
            ->assertJsonPath('data.title', 'Buy milk')
            ->assertJsonPath('data.description', 'Two liters')
            ->assertJsonPath('data.is_completed', false);

        $this->assertDatabaseHas('todos', [
            'title' => 'Buy milk',
            'is_completed' => false,
        ]);
    }

    public function test_it_creates_a_todo_without_a_description(): void
    {
        $this->postJson('/api/todos', ['title' => 'Just a title'])
            ->assertCreated()
            ->assertJsonPath('data.description', null);
    }

    public function test_create_requires_a_title(): void
    {
        $this->postJson('/api/todos', ['description' => 'No title'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);

        $this->assertDatabaseCount('todos', 0);
    }

    public function test_create_rejects_a_title_that_is_too_long(): void
    {
        $this->postJson('/api/todos', ['title' => str_repeat('a', 256)])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);
    }

    public function test_it_updates_title_and_description(): void
    {
        $todo = Todo::factory()->create();

        $this->patchJson("/api/todos/{$todo->id}", [
            'title' => 'Updated title',
            'description' => 'Updated note',
        ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Updated title')
            ->assertJsonPath('data.description', 'Updated note');

        $this->assertDatabaseHas('todos', [
            'id' => $todo->id,
            'title' => 'Updated title',
            'description' => 'Updated note',
        ]);
    }

    public function test_update_rejects_an_empty_title(): void
    {
        $todo = Todo::factory()->create();

        $this->patchJson("/api/todos/{$todo->id}", ['title' => ''])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title']);
    }

    public function test_completed_todos_stay_in_the_list_and_can_be_toggled_back(): void
    {
        $todo = Todo::factory()->create();

        $this->patchJson("/api/todos/{$todo->id}", ['is_completed' => true])
            ->assertOk()
            ->assertJsonPath('data.is_completed', true);

        $this->getJson('/api/todos')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $todo->id)
            ->assertJsonPath('data.0.is_completed', true);

        $this->patchJson("/api/todos/{$todo->id}", ['is_completed' => false])
            ->assertOk()
            ->assertJsonPath('data.is_completed', false);
    }

    public function test_it_deletes_a_todo(): void
    {
        $todo = Todo::factory()->create();

        $this->deleteJson("/api/todos/{$todo->id}")->assertNoContent();

        $this->assertDatabaseMissing('todos', ['id' => $todo->id]);
    }

    public function test_it_clears_only_completed_todos(): void
    {
        Todo::factory()->count(2)->create();
        Todo::factory()->completed()->count(3)->create();

        $this->deleteJson('/api/todos/completed')
            ->assertOk()
            ->assertJsonPath('deleted', 3);

        $this->assertDatabaseCount('todos', 2);
        $this->assertDatabaseMissing('todos', ['is_completed' => true]);
    }

    public function test_missing_ids_return_404(): void
    {
        $this->patchJson('/api/todos/999', ['title' => 'Nope'])->assertNotFound();
        $this->deleteJson('/api/todos/999')->assertNotFound();
    }
}
