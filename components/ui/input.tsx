import { forwardRef, type InputHTMLAttributes } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = "", ...props }, ref) => (
    <input
      ref={ref}
      className={`w-full rounded border border-[var(--terminal-border)] bg-[var(--terminal-bg)] px-3 py-2 font-mono text-sm text-[var(--terminal-text)] placeholder:text-[var(--terminal-muted)] focus:border-[var(--terminal-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--terminal-accent)] ${className}`.trim()}
      {...props}
    />
  ),
);

Input.displayName = "Input";
