import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';

type Todo = {
    id: number;
    title: string;
    description: string | null;
    is_completed: boolean;
    created_at: string | null;
    updated_at: string | null;
};

type Filter = 'all' | 'active' | 'completed';

type ErrorBody = {
    message?: string;
    errors?: Record<string, string[]>;
};

type RequestOptions = {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: unknown;
};

async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const response = await fetch(`/api${path}`, {
        method: options.method ?? 'GET',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
        },
        body:
            options.body === undefined
                ? undefined
                : JSON.stringify(options.body),
    });

    if (!response.ok) {
        let message = `Request failed (${response.status}).`;

        try {
            const data = (await response.json()) as ErrorBody;
            const firstError = data.errors
                ? Object.values(data.errors)[0]?.[0]
                : undefined;
            message = firstError ?? data.message ?? message;
        } catch {
            // Response was not JSON; keep the generic message.
        }

        throw new Error(message);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return (await response.json()) as T;
}

function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Something went wrong.';
}

function CheckIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            className={className}
            fill="none"
            stroke="currentColor"
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
    );
}

function PencilIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z" />
        </svg>
    );
}

function TrashIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <path d="M3 6h18" />
            <path d="M8 6V4h8v2" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
        </svg>
    );
}

function NoteCheckIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect x="4" y="3" width="16" height="18" rx="3" />
            <path d="M8.5 12.5l2.5 2.5 4.5-5" />
        </svg>
    );
}

function EmptyIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect x="5" y="3" width="14" height="18" rx="3" />
            <path d="M9 8h6M9 12h6M9 16h3" />
        </svg>
    );
}

type TodoRowProps = {
    todo: Todo;
    busy: boolean;
    onToggle: (todo: Todo) => void;
    onSave: (
        id: number,
        title: string,
        description: string,
    ) => Promise<boolean>;
    onDelete: (id: number) => void;
};

function TodoRow({ todo, busy, onToggle, onSave, onDelete }: TodoRowProps) {
    const [editing, setEditing] = useState(false);
    const [title, setTitle] = useState(todo.title);
    const [note, setNote] = useState(todo.description ?? '');

    const startEditing = () => {
        setTitle(todo.title);
        setNote(todo.description ?? '');
        setEditing(true);
    };

    const handleSave = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (title.trim() === '') {
            return;
        }

        const saved = await onSave(todo.id, title, note);

        if (saved) {
            setEditing(false);
        }
    };

    if (editing) {
        return (
            <li className="rounded-2xl border border-zinc-300 bg-white p-4 shadow-md ring-4 ring-amber-100">
                <form onSubmit={handleSave} className="space-y-2">
                    <input
                        autoFocus
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        disabled={busy}
                        maxLength={255}
                        aria-label="Task title"
                        className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900 transition outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 disabled:opacity-60"
                    />
                    <input
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        disabled={busy}
                        maxLength={1000}
                        placeholder="Note (optional)"
                        aria-label="Task note"
                        className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-700 transition outline-none placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200 disabled:opacity-60"
                    />
                    <div className="flex justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={() => setEditing(false)}
                            disabled={busy}
                            className="rounded-lg px-3.5 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-60"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={busy || title.trim() === ''}
                            className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {busy ? 'Saving…' : 'Save'}
                        </button>
                    </div>
                </form>
            </li>
        );
    }

    return (
        <li
            className={`group flex items-start gap-3 rounded-2xl border p-4 transition ${
                todo.is_completed
                    ? 'border-zinc-200/80 bg-zinc-50 shadow-none'
                    : 'border-zinc-200 bg-white shadow-sm hover:border-zinc-300 hover:shadow-md'
            } ${busy ? 'opacity-60' : ''}`}
        >
            <button
                type="button"
                onClick={() => onToggle(todo)}
                disabled={busy}
                role="checkbox"
                aria-checked={todo.is_completed}
                aria-label={
                    todo.is_completed ? 'Mark as active' : 'Mark as done'
                }
                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition disabled:cursor-not-allowed ${
                    todo.is_completed
                        ? 'border-amber-400 bg-amber-400 text-zinc-900'
                        : 'border-zinc-300 text-transparent hover:border-amber-400 hover:text-amber-400'
                }`}
            >
                <CheckIcon />
            </button>

            <div className="min-w-0 flex-1">
                <p
                    className={`text-sm leading-5 font-medium break-words ${
                        todo.is_completed
                            ? 'text-zinc-400 line-through'
                            : 'text-zinc-900'
                    }`}
                >
                    {todo.title}
                </p>
                {todo.description && (
                    <p
                        className={`mt-1 text-sm leading-5 break-words ${
                            todo.is_completed
                                ? 'text-zinc-400 line-through'
                                : 'text-zinc-500'
                        }`}
                    >
                        {todo.description}
                    </p>
                )}
            </div>

            <div className="flex shrink-0 gap-0.5 transition sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                <button
                    type="button"
                    onClick={startEditing}
                    disabled={busy}
                    aria-label="Edit task"
                    title="Edit"
                    className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 disabled:opacity-60"
                >
                    <PencilIcon />
                </button>
                <button
                    type="button"
                    onClick={() => onDelete(todo.id)}
                    disabled={busy}
                    aria-label="Delete task"
                    title="Delete"
                    className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
                >
                    <TrashIcon />
                </button>
            </div>
        </li>
    );
}

const FILTERS: { value: Filter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
];

export default function TodoPage() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [loadFailed, setLoadFailed] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<Filter>('all');
    const [title, setTitle] = useState<string>('');
    const [note, setNote] = useState<string>('');
    const [adding, setAdding] = useState<boolean>(false);
    const [clearing, setClearing] = useState<boolean>(false);
    const [busyIds, setBusyIds] = useState<number[]>([]);

    const loadTodos = useCallback(async () => {
        setLoading(true);
        setLoadFailed(false);

        try {
            const result = await api<{ data: Todo[] }>('/todos');
            setTodos(result.data);
            setError(null);
        } catch (err) {
            setLoadFailed(true);
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadTodos();
    }, [loadTodos]);

    const setBusy = (id: number, busy: boolean) => {
        setBusyIds((current) =>
            busy ? [...current, id] : current.filter((value) => value !== id),
        );
    };

    const replaceTodo = (updated: Todo) => {
        setTodos((current) =>
            current.map((todo) => (todo.id === updated.id ? updated : todo)),
        );
    };

    const handleAdd = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (title.trim() === '' || adding) {
            return;
        }

        setAdding(true);
        setError(null);

        try {
            const result = await api<{ data: Todo }>('/todos', {
                method: 'POST',
                body: { title, description: note.trim() === '' ? null : note },
            });
            setTodos((current) => [result.data, ...current]);
            setTitle('');
            setNote('');
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setAdding(false);
        }
    };

    const handleToggle = async (todo: Todo) => {
        setBusy(todo.id, true);
        setError(null);

        try {
            const result = await api<{ data: Todo }>(`/todos/${todo.id}`, {
                method: 'PATCH',
                body: { is_completed: !todo.is_completed },
            });
            replaceTodo(result.data);
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(todo.id, false);
        }
    };

    const handleSave = async (
        id: number,
        newTitle: string,
        newNote: string,
    ): Promise<boolean> => {
        setBusy(id, true);
        setError(null);

        try {
            const result = await api<{ data: Todo }>(`/todos/${id}`, {
                method: 'PATCH',
                body: {
                    title: newTitle,
                    description: newNote.trim() === '' ? null : newNote,
                },
            });
            replaceTodo(result.data);

            return true;
        } catch (err) {
            setError(errorMessage(err));

            return false;
        } finally {
            setBusy(id, false);
        }
    };

    const handleDelete = async (id: number) => {
        setBusy(id, true);
        setError(null);

        try {
            await api<void>(`/todos/${id}`, { method: 'DELETE' });
            setTodos((current) => current.filter((todo) => todo.id !== id));
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setBusy(id, false);
        }
    };

    const handleClearCompleted = async () => {
        setClearing(true);
        setError(null);

        try {
            await api<{ deleted: number }>('/todos/completed', {
                method: 'DELETE',
            });
            setTodos((current) => current.filter((todo) => !todo.is_completed));
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setClearing(false);
        }
    };

    const activeCount = useMemo(
        () => todos.filter((todo) => !todo.is_completed).length,
        [todos],
    );
    const completedCount = todos.length - activeCount;

    const visibleTodos = useMemo(() => {
        if (filter === 'active') {
            return todos.filter((todo) => !todo.is_completed);
        }

        if (filter === 'completed') {
            return todos.filter((todo) => todo.is_completed);
        }

        return todos;
    }, [todos, filter]);

    const emptyContent = (): { heading: string; text: string } => {
        if (todos.length === 0) {
            return {
                heading: 'No tasks yet',
                text: 'Add your first task above to get started.',
            };
        }

        if (filter === 'active') {
            return {
                heading: 'All caught up',
                text: 'You have no active tasks.',
            };
        }

        return {
            heading: 'Nothing completed yet',
            text: 'Finished tasks will show up here.',
        };
    };

    const empty = emptyContent();

    return (
        <>
            <Head title="To-Do List" />

            <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 antialiased [color-scheme:light]">
                <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur">
                    <div className="mx-auto flex h-16 w-full max-w-2xl items-center justify-between gap-4 px-4">
                        <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-900 shadow-sm">
                                <NoteCheckIcon />
                            </span>
                            <h1 className="text-lg font-semibold tracking-tight">
                                To-Do List
                            </h1>
                        </div>

                        <p className="text-sm text-zinc-500" aria-live="polite">
                            <span className="font-medium text-zinc-900">
                                {activeCount}
                            </span>{' '}
                            active
                            <span className="mx-1.5 text-zinc-300">·</span>
                            <span className="font-medium text-zinc-900">
                                {completedCount}
                            </span>{' '}
                            completed
                        </p>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-2xl px-4 py-8">
                    {error && (
                        <div
                            role="alert"
                            className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                        >
                            <span>{error}</span>
                            <button
                                type="button"
                                onClick={() => setError(null)}
                                className="shrink-0 font-medium underline underline-offset-2 hover:text-red-950"
                            >
                                Dismiss
                            </button>
                        </div>
                    )}

                    <form
                        onSubmit={handleAdd}
                        className="mb-8 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm transition focus-within:border-zinc-300 focus-within:shadow-md"
                    >
                        <input
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            disabled={adding}
                            maxLength={255}
                            placeholder="Add a task…  (press Enter)"
                            aria-label="New task title"
                            className="w-full bg-transparent text-base font-medium text-zinc-900 outline-none placeholder:font-normal placeholder:text-zinc-400 disabled:opacity-60"
                        />
                        <input
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            disabled={adding}
                            maxLength={1000}
                            placeholder="Add a short note (optional)"
                            aria-label="New task note"
                            className="mt-2 w-full bg-transparent text-sm text-zinc-600 outline-none placeholder:text-zinc-400 disabled:opacity-60"
                        />
                        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                            <span className="text-xs text-zinc-400">
                                Press Enter to add
                            </span>
                            <button
                                type="submit"
                                disabled={adding || title.trim() === ''}
                                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:shadow-none"
                            >
                                {adding ? 'Adding…' : 'Add task'}
                            </button>
                        </div>
                    </form>

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div
                            role="tablist"
                            aria-label="Filter tasks"
                            className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-1"
                        >
                            {FILTERS.map((item) => (
                                <button
                                    key={item.value}
                                    type="button"
                                    role="tab"
                                    aria-selected={filter === item.value}
                                    onClick={() => setFilter(item.value)}
                                    className={`rounded-lg px-3.5 py-1.5 text-sm transition ${
                                        filter === item.value
                                            ? 'bg-white font-medium text-zinc-900 shadow-sm'
                                            : 'text-zinc-500 hover:text-zinc-900'
                                    }`}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 text-sm text-zinc-500">
                            <span>
                                {activeCount} of {todos.length} remaining
                            </span>
                            <button
                                type="button"
                                onClick={handleClearCompleted}
                                disabled={completedCount === 0 || clearing}
                                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 font-medium text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white"
                            >
                                {clearing ? 'Clearing…' : 'Clear completed'}
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center gap-3 py-16 text-sm text-zinc-500">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700" />
                            Loading tasks…
                        </div>
                    ) : loadFailed ? (
                        <div className="py-16 text-center">
                            <button
                                type="button"
                                onClick={() => void loadTodos()}
                                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-700"
                            >
                                Try again
                            </button>
                        </div>
                    ) : visibleTodos.length === 0 ? (
                        <div className="flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 bg-white/60 px-6 py-14 text-center">
                            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
                                <EmptyIcon />
                            </span>
                            <p className="text-sm font-medium text-zinc-800">
                                {empty.heading}
                            </p>
                            <p className="mt-1 text-sm text-zinc-500">
                                {empty.text}
                            </p>
                        </div>
                    ) : (
                        <ul className="space-y-2.5">
                            {visibleTodos.map((todo) => (
                                <TodoRow
                                    key={todo.id}
                                    todo={todo}
                                    busy={busyIds.includes(todo.id)}
                                    onToggle={(item) => void handleToggle(item)}
                                    onSave={handleSave}
                                    onDelete={(id) => void handleDelete(id)}
                                />
                            ))}
                        </ul>
                    )}
                </main>
            </div>
        </>
    );
}

// Opt out of the starter kit's default AppLayout (sidebar + header).
TodoPage.layout = (page: ReactNode) => page;
