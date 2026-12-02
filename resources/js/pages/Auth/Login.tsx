import { Form, Link } from '@inertiajs/react';

import GoldButton from '../../components/GoldButton';
import TextField from '../../components/TextField';
import AuthLayout from '../../layouts/AuthLayout';

export default function Login() {
    return (
        <AuthLayout
            title="ログイン"
            lead="今日のやることを確認しましょう。"
            footer={
                <>
                    はじめての方は{' '}
                    <Link href="/register" className="text-gold underline underline-offset-4">
                        新規登録
                    </Link>
                </>
            }
        >
            <Form
                action="/login"
                method="post"
                resetOnError={['password']}
                transform={(data) => ({ ...data, remember: data.remember === 'on' })}
                className="flex flex-col gap-5"
            >
                {({ errors, processing }) => (
                    <>
                        <TextField
                            label="メールアドレス"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            error={errors.email}
                        />
                        <TextField
                            label="パスワード"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            error={errors.password}
                        />
                        <label className="flex items-center gap-3 text-sm text-muted">
                            <input type="checkbox" name="remember" className="size-4 accent-gold" />
                            ログインしたままにする
                        </label>
                        <GoldButton type="submit" disabled={processing}>
                            ログイン
                        </GoldButton>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
