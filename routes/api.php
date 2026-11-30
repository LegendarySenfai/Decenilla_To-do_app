<?php

use App\Http\Controllers\Api\TodoController;
use Illuminate\Support\Facades\Route;

// Must be registered before the {todo} routes so "completed" is not treated as an ID.
Route::delete('todos/completed', [TodoController::class, 'destroyCompleted'])
    ->name('todos.destroyCompleted');

Route::apiResource('todos', TodoController::class)->except(['show']);
