import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: LucideIcon;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  icon: Icon,
  children,
  className = "",
  ...props
}: ButtonProps) {
  const variants: Record<ButtonVariant, string> = {
    primary: "bg-sender-accent text-white hover:bg-sender-accent-hover shadow-sm",
    secondary: "border border-sender-border bg-sender-elevated text-sender-text hover:border-sender-accent/50 hover:bg-sender-elevated/80",
    ghost: "text-sender-muted hover:bg-sender-elevated hover:text-sender-text",
  };

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent focus-visible:ring-offset-2 focus-visible:ring-offset-sender-background disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {Icon && <Icon size={17} strokeWidth={1.8} aria-hidden="true" />}
      {children}
    </button>
  );
}

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: LucideIcon;
  hint?: string;
  trailing?: ReactNode;
}

export function TextField({
  label,
  icon: Icon,
  hint,
  trailing,
  className = "",
  id,
  ...props
}: TextFieldProps) {
  const inputId = id ?? props.name ?? props.type ?? label.toLowerCase().replace(/\s+/g, "-");

  return (
    <div className="w-full">
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-sender-text">
        {label}
      </label>
      <div className="flex min-h-12 items-center gap-3 rounded-xl border border-sender-border bg-sender-elevated px-3.5 transition-colors focus-within:border-sender-accent focus-within:ring-2 focus-within:ring-sender-accent/15">
        {Icon && <Icon size={18} className="shrink-0 text-sender-muted" aria-hidden="true" />}
        <input
          id={inputId}
          className={`min-w-0 flex-1 bg-transparent py-3 text-sm text-sender-text outline-none placeholder:text-sender-muted/70 ${className}`}
          {...props}
        />
        {trailing}
      </div>
      {hint && <p className="mt-1.5 text-xs text-sender-muted">{hint}</p>}
    </div>
  );
}

interface AvatarProps {
  name: string;
  imageUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
}

export function Avatar({ name, imageUrl, size = "md" }: AvatarProps) {
  const dimensions = {
    sm: "size-9 text-xs",
    md: "size-11 text-sm",
    lg: "size-20 text-2xl",
    xl: "size-24 text-3xl",
  };

  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-sender-border bg-sender-elevated font-semibold text-sender-accent ${dimensions[size]}`}>
      {imageUrl ? (
        <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{name.trim().charAt(0).toUpperCase() || "?"}</span>
      )}
    </div>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-xl bg-sender-accent text-white shadow-lg shadow-sender-accent/15">
        <span className="text-lg font-bold">S</span>
      </div>
      {!compact && (
        <div>
          <p className="text-lg font-semibold tracking-tight text-sender-text">sender</p>
          <p className="text-[11px] text-sender-muted">conversas mais próximas</p>
        </div>
      )}
    </div>
  );
}
