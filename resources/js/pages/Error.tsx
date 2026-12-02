interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <>
            <div className="flex min-h-screen items-center justify-center bg-ink px-6 text-ivory">
                <main className="flex items-center gap-4 text-muted">
                    <span className="border-r border-line pr-4 text-lg font-medium text-gold">{error.status}</span>
                    <p className="text-sm">{error.message}</p>
                </main>
            </div>
        </>
    );
}
