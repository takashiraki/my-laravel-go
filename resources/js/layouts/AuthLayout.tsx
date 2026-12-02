import type { ReactNode } from 'react';

interface Props {
    title: string;
    lead: string;
    children: ReactNode;
    footer: ReactNode;
}

export default function AuthLayout({ title, lead, children, footer }: Props) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,#29231799,transparent_60%)] px-5 py-12">
            <main className="flex w-full max-w-md flex-col gap-8">
                <header className="flex flex-col gap-3 text-center">
                    <p className="font-serif text-2xl text-gold italic">Todo</p>
                    <h1 className="text-2xl font-medium tracking-wide">{title}</h1>
                    <p className="text-sm text-muted">{lead}</p>
                </header>
                <section className="rounded-2xl border border-line bg-panel p-6 shadow-2xl shadow-black sm:p-8">
                    {children}
                </section>
                <footer className="text-center text-sm text-muted">{footer}</footer>
            </main>
        </div>
    );
}
