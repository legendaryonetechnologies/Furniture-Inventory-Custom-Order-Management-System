import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';
import { getStatusBadgeClass } from '@/utils/status';
import { X } from 'lucide-react';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#465642]/50 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'bg-[#465642] text-white hover:bg-[#364632] dark:bg-[#A7BE96] dark:text-[#171C19] dark:hover:bg-[#b7cca8]',
        secondary: 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[#E4E3DC] dark:hover:bg-[#374239]',
        warm: 'bg-[#795B43] text-white hover:bg-[#664b36] dark:bg-[#D6A280] dark:text-[#171C19]',
        terracotta: 'bg-[#C17C59] text-white hover:bg-[#aa6b4b]',
        outline: 'border border-[var(--border-color)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-surface)]',
        ghost: 'hover:bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
        danger: 'bg-[#BC4545] text-white hover:bg-[#a23838]',
      },
      size: {
        xs: 'h-7 px-2.5 text-xs',
        sm: 'h-8 px-3 text-xs',
        md: 'h-9 px-3.5',
        lg: 'h-10 px-4.5 text-sm',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card-surface', className)} {...props} />;
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'flex h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-1.5 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#465642]/35 focus:border-[#465642] transition-colors disabled:opacity-50',
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'flex min-h-[76px] w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#465642]/35 focus:border-[#465642] transition-colors',
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'flex h-9 w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2.5 py-1.5 text-[13px] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#465642]/35 focus:border-[#465642] transition-colors cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn('text-[12.5px] font-medium text-[var(--text-secondary)] block mb-1', className)} {...props} />;
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
        getStatusBadgeClass(status),
        className
      )}
    >
      {status}
    </span>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  badge,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="font-heading text-[22px] sm:text-[26px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap shrink-0">{actions}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  accentColor = 'olive',
  onClick,
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  accentColor?: 'olive' | 'walnut' | 'terracotta' | 'info' | 'success' | 'warning' | 'danger' | 'production';
  onClick?: () => void;
}) {
  const accentMap = {
    olive: 'bg-[#465642]/10 text-[#465642] dark:bg-[#A7BE96]/15 dark:text-[#A7BE96]',
    walnut: 'bg-[#795B43]/10 text-[#795B43] dark:bg-[#D6A280]/15 dark:text-[#D6A280]',
    terracotta: 'bg-[#C17C59]/12 text-[#C17C59] dark:bg-[#D6906B]/15 dark:text-[#D6906B]',
    info: 'bg-[#326DAB]/10 text-[#326DAB] dark:bg-[#326DAB]/20 dark:text-[#8FB8E3]',
    success: 'bg-[#24734D]/10 text-[#24734D] dark:bg-[#45805A]/20 dark:text-[#86C7A0]',
    warning: 'bg-[#A76A18]/10 text-[#A76A18] dark:bg-[#B78432]/20 dark:text-[#E5B869]',
    danger: 'bg-[#BC4545]/10 text-[#BC4545] dark:bg-[#BC4545]/20 dark:text-[#EB9696]',
    production: 'bg-[#8262A6]/10 text-[#8262A6] dark:bg-[#8262A6]/20 dark:text-[#C4AEE0]',
  };
  return (
    <Card
      onClick={onClick}
      className={cn(
        'p-4 flex flex-col justify-between gap-2 transition-all duration-150',
        onClick && 'cursor-pointer hover:border-[#465642]/50 hover:shadow-md'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-medium text-[var(--text-secondary)] leading-snug">{label}</span>
        {icon && (
          <div className={cn('h-8 w-8 rounded-lg flex items-center justify-center shrink-0', accentMap[accentColor])}>
            {icon}
          </div>
        )}
      </div>
      <div>
        <div className="font-heading text-[22px] sm:text-[26px] font-bold tabular-nums text-[var(--text-primary)] leading-tight">
          {value}
        </div>
        {sublabel && <div className="text-[11.5px] text-[var(--text-muted)] mt-1">{sublabel}</div>}
      </div>
    </Card>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-2xl',
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
  footer?: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-[1px]" role="dialog" aria-modal="true">
      <div className={cn('card-surface w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl', maxWidth)}>
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--border-color)]">
          <div>
            <h2 className="font-heading text-[17px] font-semibold text-[var(--text-primary)]">{title}</h2>
            {description && <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">{description}</p>}
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close dialog">
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-5 overflow-y-auto scrollbar-thin flex-1">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t border-[var(--border-color)] bg-[var(--bg-surface)]/60 flex items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="text-center py-12 px-4">
      <p className="font-heading text-[15px] font-semibold text-[var(--text-primary)]">{title}</p>
      <p className="text-[13px] text-[var(--text-muted)] mt-1 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
