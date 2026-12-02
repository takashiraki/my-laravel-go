import { Form, Link, router } from '@inertiajs/react';
import { useState } from 'react';

import GoldButton from '../../components/GoldButton';

interface Todo {
    id: number;
    title: string;
    completed: boolean;
}

interface Props {
    auth: { user: { name: string } };
    todos: Todo[];
}

const filters = { all: 'すべて', active: '未完了', done: '完了' };

type Filter = keyof typeof filters;

const emptyMessages: Record<Filter, string> = {
    all: 'まだ何もありません。最初のやることを追加しましょう。',
    active: 'すべて完了しました。',
    done: '完了したものはまだありません。',
};

export default function Index({ auth, todos }: Props) {
    const [filter, setFilter] = useState<Filter>('all');

    const done = todos.filter((todo) => todo.completed).length;
    const percent = todos.length === 0 ? 0 : Math.round((done / todos.length) * 100);
    const visible = todos.filter((todo) => filter === 'all' || todo.completed === (filter === 'done'));

    return (
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#29231799,transparent_60%)]">
            <div className="mx-auto flex max-w-2xl flex-col gap-8 px-5 py-8 sm:py-12">
                <header className="flex items-center justify-between gap-4">
                    <p className="font-serif text-2xl text-gold italic">Todo</p>
                    <div className="flex min-w-0 items-center gap-4 text-sm text-muted">
                        <span className="truncate">{auth.user.name}</span>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="shrink-0 rounded-lg border border-line px-3 py-2 transition hover:border-gold hover:text-gold"
                        >
                            ログアウト
                        </Link>
                    </div>
                </header>

                <main className="flex flex-col gap-6">
                    <div className="flex flex-col gap-4">
                        <div className="flex items-end justify-between gap-4">
                            <h1 className="text-3xl font-medium tracking-wide">やること</h1>
                            <p className="text-sm text-muted">
                                {todos.length}件中 <span className="text-gold">{done}件</span> 完了
                            </p>
                        </div>
                        <div
                            role="progressbar"
                            aria-label="完了した割合"
                            aria-valuenow={percent}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-1 overflow-hidden rounded-full bg-line"
                        >
                            <div
                                className="h-full bg-linear-to-r from-gold to-gold-light transition-all duration-500"
                                style={{ width: `${percent}%` }}
                            />
                        </div>
                    </div>

                    <Form
                        action="/todos"
                        method="post"
                        resetOnSuccess
                        options={{ preserveScroll: true }}
                        className="flex flex-col gap-2"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="flex gap-3">
                                    <input
                                        name="title"
                                        aria-label="新しいやること"
                                        placeholder="新しいやることを入力"
                                        autoComplete="off"
                                        required
                                        maxLength={255}
                                        className="min-w-0 flex-1 rounded-lg border border-line bg-panel px-4 py-3 transition placeholder:text-muted focus:border-gold"
                                    />
                                    <GoldButton type="submit" disabled={processing} className="shrink-0">
                                        追加
                                    </GoldButton>
                                </div>
                                {errors.title && (
                                    <p role="alert" className="text-sm text-danger">
                                        {errors.title}
                                    </p>
                                )}
                            </>
                        )}
                    </Form>

                    <div className="flex gap-2" role="group" aria-label="表示の切り替え">
                        {(Object.keys(filters) as Filter[]).map((key) => (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={filter === key}
                                onClick={() => setFilter(key)}
                                className="rounded-full border border-transparent px-4 py-2 text-sm text-muted transition hover:text-ivory aria-pressed:border-gold/40 aria-pressed:text-gold"
                            >
                                {filters[key]}
                            </button>
                        ))}
                    </div>

                    {visible.length === 0 ? (
                        <p className="rounded-2xl border border-dashed border-line px-6 py-14 text-center text-sm text-muted">
                            {emptyMessages[filter]}
                        </p>
                    ) : (
                        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
                            {visible.map((todo) => (
                                <TodoRow key={todo.id} todo={todo} />
                            ))}
                        </ul>
                    )}
                </main>
            </div>
        </div>
    );
}

function TodoRow({ todo }: { todo: Todo }) {
    const [editing, setEditing] = useState(false);
    const url = `/todos/${todo.id}`;

    if (editing) {
        return (
            <li className="p-4">
                <Form
                    action={url}
                    method="patch"
                    options={{ preserveScroll: true }}
                    onSuccess={() => setEditing(false)}
                    className="flex flex-col gap-2"
                >
                    {({ errors, processing }) => (
                        <>
                            <div className="flex flex-wrap gap-2">
                                <input
                                    name="title"
                                    aria-label="やることを編集"
                                    defaultValue={todo.title}
                                    autoFocus
                                    required
                                    maxLength={255}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Escape' && !event.nativeEvent.isComposing) setEditing(false);
                                    }}
                                    className="min-w-0 flex-1 basis-48 rounded-lg border border-line bg-ink px-3 py-2 focus:border-gold"
                                />
                                <button type="submit" disabled={processing} className="px-3 py-2 text-sm text-gold">
                                    保存
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="px-3 py-2 text-sm text-muted"
                                >
                                    やめる
                                </button>
                            </div>
                            {errors.title && (
                                <p role="alert" className="text-sm text-danger">
                                    {errors.title}
                                </p>
                            )}
                        </>
                    )}
                </Form>
            </li>
        );
    }

    return (
        <li className="flex items-center gap-4 px-4 py-3 transition hover:bg-white/3">
            <input
                type="checkbox"
                checked={todo.completed}
                aria-label={`「${todo.title}」を完了にする`}
                onChange={() => router.patch(url, { completed: !todo.completed }, { preserveScroll: true })}
                className="size-5 shrink-0 accent-gold"
            />
            <span className={`min-w-0 flex-1 wrap-anywhere ${todo.completed ? 'text-muted line-through' : ''}`}>
                {todo.title}
            </span>
            <div className="flex shrink-0 text-sm text-muted">
                <button
                    type="button"
                    aria-label={`「${todo.title}」を編集`}
                    onClick={() => setEditing(true)}
                    className="p-2 transition hover:text-gold"
                >
                    編集
                </button>
                <button
                    type="button"
                    aria-label={`「${todo.title}」を削除`}
                    onClick={() => router.delete(url, { preserveScroll: true })}
                    className="p-2 transition hover:text-danger"
                >
                    削除
                </button>
            </div>
        </li>
    );
}
