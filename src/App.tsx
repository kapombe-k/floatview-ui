import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { DashboardPagePremium } from '@/pages/DashboardPagePremium';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { TransactionDetailPagePremium } from '@/pages/TransactionDetailPagePremium';
import { AccountsPagePremium } from '@/pages/AccountsPagePremium';
import { AccountDetailPagePremium } from '@/pages/AccountDetailPagePremium';
import { AnalyticsPagePremium } from '@/pages/AnalyticsPagePremium';
import { ReportsPagePremium } from '@/pages/ReportsPagePremium';
import { SettingsPage } from '@/pages/SettingsPage';
import { useAuthStore } from '@/store/authStore';
import type { ReactNode } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <TooltipProvider delayDuration={300}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />

          {/* Protected routes */}
          <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPagePremium />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/transactions/:id" element={<TransactionDetailPagePremium />} />
            <Route path="/accounts" element={<AccountsPagePremium />} />
            <Route path="/accounts/:id" element={<AccountDetailPagePremium />} />
            <Route path="/analytics" element={<AnalyticsPagePremium />} />
            <Route path="/reports" element={<ReportsPagePremium />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  );
}
