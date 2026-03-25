import { forwardRef, type ButtonHTMLAttributes } from "react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "primary", type = "button", ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center rounded border px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-wide transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 disabled:pointer-events-none disabled:opacity-50";
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "border-[var(--terminal-accent)] bg-[var(--terminal-bg)] text-[var(--terminal-accent)] hover:bg-[var(--terminal-surface)] focus-visible:outline-[var(--terminal-accent)]",
      secondary:
        "border-[var(--terminal-border)] bg-[var(--terminal-surface)] text-[var(--terminal-muted)] hover:border-[var(--terminal-accent)] hover:text-[var(--terminal-accent)] focus-visible:outline-[var(--terminal-accent)]",
    };
    return (
      <button
        ref={ref}
        type={type}
        className={`${base} ${variants[variant]} ${className}`.trim()}
        {...props}
      />
    );
  },
);

Button.displayName = "Button";
