import type { Provider } from '../types/enums';

export function formatKES(amount: number, decimals = 2): string {
  return `KES ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatAmount(amount: number): string {
  return amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatRelativeTime(isoDate: string): string {
  const now = new Date();
  const date = new Date(isoDate);
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  return date.toLocaleDateString('en-KE', { day: 'numeric', month: 'short' });
}

export function formatDateTime(isoDate: string): string {
  return new Date(isoDate).toLocaleString('en-KE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-KE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-KE', {
    day: '2-digit',
    month: 'short',
  });
}

export function isStale(isoDate: string, thresholdMinutes = 5): boolean {
  const now = new Date();
  const date = new Date(isoDate);
  const diffMin = (now.getTime() - date.getTime()) / 60000;
  return diffMin > thresholdMinutes;
}

export function getProviderLabel(provider: Provider): string {
  const labels: Record<Provider, string> = {
    MPESA: 'M-PESA',
    EQUITY: 'Equity Bank',
    KCB: 'KCB Bank',
    ABSA: 'ABSA Bank',
  };
  return labels[provider];
}

export function getProviderColor(provider: Provider): string {
  const colors: Record<Provider, string> = {
    MPESA: '#00A651',
    EQUITY: '#DB2327',
    KCB: '#004494',
    ABSA: '#DC0032',
  };
  return colors[provider];
}

export function maskAccountNumber(account: string): string {
  if (account.length <= 4) return account;
  return '***' + account.slice(-4);
}

export function subDays(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

export function isoMinutesAgo(minutes: number): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutes);
  return d.toISOString();
}

export function isoHoursAgo(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - hours);
  return d.toISOString();
}

/** Alias for formatRelativeTime — "2 min ago", "3h ago", etc. */
export const formatTimeAgo = formatRelativeTime;
