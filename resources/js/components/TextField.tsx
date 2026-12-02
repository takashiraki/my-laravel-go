import { type InputHTMLAttributes, useId } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export default function TextField({ label, error, ...input }: Props) {
    const id = useId();

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm text-muted">
                {label}
            </label>
            <input
                {...input}
                id={id}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-lg border border-line bg-ink px-4 py-3 text-base transition focus:border-gold aria-invalid:border-danger"
            />
            {error && (
                <p id={`${id}-error`} role="alert" className="text-sm text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
