import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";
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

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, description, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-sender-border bg-sender-surface p-0 text-sender-text shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-sender-muted transition-colors hover:bg-sender-elevated hover:text-sender-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sender-accent"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {description && (
          <p id={descriptionId} className="mt-3 text-sm leading-6 text-sender-muted">
            {description}
          </p>
        )}
        <div className="mt-6">{children}</div>
      </div>
    </dialog>
  );
}
