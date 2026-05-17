import { cn } from '@/lib/utils';
import type { Provider } from '@/types/enums';
import { getProviderColor } from '@/utils/formatters';

interface ProviderIconProps {
  provider: Provider;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const providerInitials: Record<Provider, string> = {
  MPESA: 'MP',
  EQUITY: 'EQ',
  KCB: 'KC',
  ABSA: 'AB',
};

const sizeClasses = {
  sm: 'w-7 h-7 text-[10px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-12 h-12 text-sm',
};

export function ProviderIcon({ provider, size = 'md', className }: ProviderIconProps) {
  const color = getProviderColor(provider);
  const initials = providerInitials[provider];

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-md font-bold text-white shrink-0',
        sizeClasses[size],
        className,
      )}
      style={{ backgroundColor: color }}
      aria-label={provider}
    >
      {initials}
    </div>
  );
}
