import { cn } from '@/lib/utils';
import { formatAmount } from '@/utils/formatters';

interface CurrencyDisplayProps {
  amount: number;
  currency?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'credit' | 'debit' | 'muted';
  className?: string;
  showCurrency?: boolean;
}

const sizeClasses = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl font-semibold',
  xl: 'text-3xl font-bold tracking-tight',
};

const variantClasses = {
  default: 'text-foreground',
  credit: 'text-credit',
  debit: 'text-debit',
  muted: 'text-muted-foreground',
};

export function CurrencyDisplay({
  amount,
  currency = 'KES',
  size = 'md',
  variant = 'default',
  className,
  showCurrency = true,
}: CurrencyDisplayProps) {
  return (
    <span className={cn(sizeClasses[size], variantClasses[variant], 'font-mono tabular-nums', className)}>
      {showCurrency && (
        <span className="text-muted-foreground font-sans font-normal mr-1 text-[0.75em]">
          {currency}
        </span>
      )}
      {formatAmount(Math.abs(amount))}
    </span>
  );
}
