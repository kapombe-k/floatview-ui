import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import type { AccountStatus, ReconciliationStatus, TransactionDirection } from '@/types/enums';

interface AccountStatusBadgeProps {
  status: AccountStatus;
  className?: string;
}

export function AccountStatusBadge({ status, className }: AccountStatusBadgeProps) {
  const config: Record<AccountStatus, { label: string; className: string }> = {
    active: { label: 'Active', className: 'bg-success/15 text-success border-success/30' },
    inactive: { label: 'Inactive', className: 'bg-muted text-muted-foreground border-border' },
    error: { label: 'Error', className: 'bg-destructive/15 text-destructive border-destructive/30' },
    pending: { label: 'Pending', className: 'bg-warning/15 text-warning border-warning/30' },
  };
  const { label, className: variantClass } = config[status];
  return (
    <Badge variant="outline" className={cn('text-[10px] font-medium uppercase tracking-wide', variantClass, className)}>
      {label}
    </Badge>
  );
}

interface ReconStatusBadgeProps {
  status: ReconciliationStatus;
  className?: string;
}

export function ReconStatusBadge({ status, className }: ReconStatusBadgeProps) {
  const config: Record<ReconciliationStatus, { label: string; className: string }> = {
    MATCHED: { label: 'Matched', className: 'bg-success/15 text-success border-success/30' },
    DISCREPANCY: { label: 'Discrepancy', className: 'bg-destructive/15 text-destructive border-destructive/30' },
    PENDING: { label: 'Pending', className: 'bg-warning/15 text-warning border-warning/30' },
  };
  const { label, className: variantClass } = config[status];
  return (
    <Badge variant="outline" className={cn('text-[10px] font-medium uppercase tracking-wide', variantClass, className)}>
      {label}
    </Badge>
  );
}

interface DirectionBadgeProps {
  direction: TransactionDirection;
  className?: string;
}

export function DirectionBadge({ direction, className }: DirectionBadgeProps) {
  const isCredit = direction === 'CREDIT';
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-[10px] font-semibold uppercase tracking-wider w-14 justify-center',
        isCredit
          ? 'bg-success/15 text-success border-success/30'
          : 'bg-destructive/15 text-destructive border-destructive/30',
        className,
      )}
    >
      {direction}
    </Badge>
  );
}

interface StaleBadgeProps {
  className?: string;
}

export function StaleBadge({ className }: StaleBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('text-[10px] font-medium bg-warning/10 text-warning border-warning/30', className)}
    >
      Stale
    </Badge>
  );
}
