import { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  title?: string;
}

export function Card({ children, title, className = '', ...rest }: CardProps) {
  return (
    <div
      className={`rounded-xl border-[0.5px] border-border bg-card px-5 py-4 shadow-none ${className}`}
      {...rest}
    >
      {title && <h3 className="mb-3 text-base font-medium text-text-primary">{title}</h3>}
      {children}
    </div>
  );
}
