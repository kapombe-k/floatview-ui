import { useLocation, useNavigate } from 'react-router-dom';
import * as Popover from '@radix-ui/react-popover';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, Settings, User, Search, Bell, TrendingDown, TrendingUp } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { formatKES, formatDateTime } from '@/utils/formatters';
import { MOCK_TRANSACTIONS } from '@/utils/mockData';

const routeTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard':    { title: 'Dashboard',         subtitle: 'Float overview across all providers' },
  '/transactions': { title: 'Unified Ledger',    subtitle: 'All transactions in one timeline' },
  '/accounts':     { title: 'Linked Accounts',   subtitle: 'Manage your provider connections' },
  '/analytics':    { title: 'Financial Insights', subtitle: 'Float trends and provider breakdown' },
  '/reports':      { title: 'Reports',           subtitle: 'Financial summaries and performance metrics' },
  '/settings':     { title: 'Settings',          subtitle: 'Configure your FloatView workspace' },
};

const RECENT = MOCK_TRANSACTIONS.slice(0, 5);

export function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const base = '/' + (location.pathname.split('/')[1] ?? '');
  const meta = routeTitles[base] ?? { title: 'FloatView', subtitle: '' };

  const initials = user?.shopName
    ? user.shopName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'FV';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="flex items-center justify-between px-8 py-6 sticky top-0 bg-surface/80 backdrop-blur-md z-40 border-b border-on-background/5">
      <div className="flex items-center gap-6">
        <SidebarTrigger className="hidden md:flex shrink-0" />
        <div className="flex flex-col leading-tight">
          <h1 className="headline text-xl font-bold tracking-tight text-on-surface">{meta.title}</h1>
          <p className="text-xs text-on-surface-variant mt-0.5">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Search */}
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline-variant" />
          <Input
            placeholder="Search..."
            className="pl-10 pr-4 h-9 w-64 bg-surface-container-low border-none rounded-full text-sm focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Notification bell */}
        <Popover.Root>
          <Popover.Trigger asChild>
            <button className="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
              <Bell className="w-5 h-5 text-on-surface-variant" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-tertiary rounded-full border-2 border-surface" />
            </button>
          </Popover.Trigger>

          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={8}
              className="z-50 w-80 bg-surface-container-lowest border border-outline-variant/30 rounded-2xl shadow-ambient overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant/30">
                <p className="text-sm font-semibold text-on-surface">Notifications</p>
                <span className="text-[10px] label font-medium px-2 py-0.5 rounded-full bg-tertiary/10 text-tertiary uppercase tracking-wider">
                  {RECENT.length} new
                </span>
              </div>

              {/* Transaction list */}
              <div className="divide-y divide-outline-variant/20">
                {RECENT.map(tx => (
                  <button
                    key={tx.id}
                    onClick={() => navigate(`/transactions/${tx.id}`)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-on-surface/[0.03] transition-colors text-left"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      tx.direction === 'CREDIT'
                        ? 'bg-secondary/10 text-secondary'
                        : 'bg-tertiary/10 text-tertiary'
                    }`}>
                      {tx.direction === 'CREDIT'
                        ? <TrendingDown size={13} />
                        : <TrendingUp size={13} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-on-surface truncate">{tx.description}</p>
                      <p className="text-[10px] label text-on-surface-variant uppercase tracking-wider mt-0.5">
                        {tx.provider} · {formatDateTime(tx.transactionTime).split(',')[0]}
                      </p>
                    </div>
                    <p className={`text-xs font-bold label shrink-0 ${
                      tx.direction === 'CREDIT' ? 'text-secondary' : 'text-tertiary'
                    }`}>
                      {tx.direction === 'CREDIT' ? '+' : '-'}{formatKES(tx.amount, 0)}
                    </p>
                  </button>
                ))}
              </div>

              {/* Footer */}
              <div className="px-4 py-3 border-t border-outline-variant/30">
                <button
                  onClick={() => navigate('/transactions')}
                  className="w-full text-xs text-primary hover:text-primary/80 font-medium transition-colors text-center"
                >
                  View all transactions →
                </button>
              </div>

              <Popover.Arrow className="fill-surface-container-lowest" />
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>

        {/* Settings */}
        <button
          onClick={() => navigate('/settings')}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
        >
          <Settings className="w-5 h-5 text-on-surface-variant" />
        </button>

        {/* User Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 rounded-lg px-3 py-1.5 hover:bg-surface-container-low transition-colors">
              <div className="hidden sm:flex flex-col items-end leading-tight">
                <span className="text-xs font-medium text-on-surface">{user?.shopName ?? 'Agent'}</span>
                <span className="text-[10px] text-on-surface-variant label">{user?.email ?? ''}</span>
              </div>
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="text-xs">
              <div className="font-semibold text-on-surface">{user?.shopName}</div>
              <div className="text-on-surface-variant font-normal mt-0.5 label text-[11px]">{user?.email}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="gap-2 text-xs cursor-pointer">
              <User style={{ width: 14, height: 14 }} />
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              className="gap-2 text-xs cursor-pointer"
              onClick={() => navigate('/settings')}
            >
              <Settings style={{ width: 14, height: 14 }} />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="gap-2 text-xs text-tertiary focus:text-tertiary cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut style={{ width: 14, height: 14 }} />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
