import { cn } from '@/lib/utils';

type BadgeVariant = 'success' | 'error' | 'warning' | 'info';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  pulse?: boolean;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  success:
    'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  error:
    'bg-rail-500/15 text-rail-400 border border-rail-500/30',
  warning:
    'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  info:
    'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30',
};

const dotStyles: Record<BadgeVariant, string> = {
  success: 'bg-emerald-400',
  error: 'bg-rail-500',
  warning: 'bg-amber-400',
  info: 'bg-cyan-400',
};

export default function Badge({
  variant = 'info',
  pulse = false,
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full',
            dotStyles[variant],
            pulse && 'animate-pulse'
          )}
        />
      )}
      {children}
    </span>
  );
}
