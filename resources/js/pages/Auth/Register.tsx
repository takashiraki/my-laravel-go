import { Form, Link } from '@inertiajs/react';

import GoldButton from '../../components/GoldButton';
import TextField from '../../components/TextField';
import AuthLayout from '../../layouts/AuthLayout';

export default function Register() {
    return (
        <AuthLayout
            title="新規登録"
            lead="登録すると、自分だけのリストを使えます。"
            footer={
                <>
                    登録済みの方は{' '}
                    <Link href="/login" className="text-gold underline underline-offset-4">
                        ログイン
                    </Link>
                </>
            }
        >
            <Form
                action="/register"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="flex flex-col gap-5"
            >
                {({ errors, processing }) => (
                    <>
                        <TextField label="名前" name="name" autoComplete="name" required error={errors.name} />
                        <TextField
                            label="メールアドレス"
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            error={errors.email}
                        />
                        <TextField
                            label="パスワード（8文字以上）"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.password}
                        />
                        <TextField
                            label="パスワード（確認）"
                            name="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.password_confirmation}
                        />
                        <GoldButton type="submit" disabled={processing}>
                            登録する
                        </GoldButton>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
