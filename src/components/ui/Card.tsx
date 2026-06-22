import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  bordered?: boolean;
  gradient?: boolean;
  hoverable?: boolean;
  headerAction?: React.ReactNode;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      title,
      subtitle,
      bordered = true,
      gradient = false,
      hoverable = false,
      headerAction,
      className,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative rounded-xl overflow-hidden',
          gradient ? 'bg-gradient-card' : 'bg-dark-800/70',
          bordered && 'border border-dark-600',
          hoverable &&
            'transition-all duration-300 hover:border-cyan-500/50 hover:shadow-glow-cyan hover:-translate-y-0.5',
          'shadow-card',
          className
        )}
        {...props}
      >
        {bordered && (
          <div className="absolute inset-0 pointer-events-none rounded-xl border border-cyan-500/0 transition-all duration-300 group-hover:border-cyan-500/30" />
        )}

        {(title || headerAction) && (
          <div className="px-5 py-4 border-b border-dark-600/80 flex items-center justify-between">
            <div>
              {title && (
                <h3 className="text-white font-semibold text-base flex items-center gap-2">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-dark-300 text-sm mt-1">{subtitle}</p>
              )}
            </div>
            {headerAction && <div className="flex items-center gap-2">{headerAction}</div>}
          </div>
        )}

        <div className="p-5">{children}</div>
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
