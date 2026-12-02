import type { ButtonHTMLAttributes } from 'react';

export default function GoldButton({ className = '', ...button }: ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            {...button}
            className={`rounded-lg bg-linear-to-b from-gold-light to-gold px-5 py-3 font-medium text-ink transition hover:brightness-110 disabled:opacity-50 ${className}`}
        />
    );
}
