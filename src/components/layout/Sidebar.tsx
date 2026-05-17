import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Building2,
  BarChart3,
  FileText,
  LogOut,
  Plus,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useAuthStore } from '@/store/authStore';
import { AddInstitutionModal } from '@/components/modals/AddInstitutionModal';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard',     path: '/dashboard',    icon: LayoutDashboard },
  { label: 'Transactions',  path: '/transactions', icon: ArrowLeftRight },
  { label: 'Accounts',      path: '/accounts',     icon: Building2 },
  { label: 'Analytics',     path: '/analytics',    icon: BarChart3 },
  { label: 'Reports',       path: '/reports',      icon: FileText },
];

export function AppSidebar() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();
  const [showLinkModal, setShowLinkModal] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <Sidebar
        collapsible="icon"
        variant="sidebar"
        className="bg-gradient-to-b from-[#1E1B18] to-[#3D2E1E] border-r border-sidebar-border shadow-lg"
      >
        {/* Logo */}
        <SidebarHeader className="border-b border-white/10 px-3 py-5">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary shadow-lg mx-auto">
            <span className="text-white font-bold text-lg headline">F</span>
          </div>
        </SidebarHeader>

        {/* Navigation */}
        <SidebarContent className="py-2 px-0">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map(item => (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild tooltip={item.label} className="h-11 mx-1.5 rounded-lg">
                      <NavLink
                        to={item.path}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 w-full h-11 px-3 rounded-lg transition-all text-white/60 hover:text-white hover:bg-white/10',
                            isActive && 'bg-primary/20 text-white border-l-2 border-primary-fixed-dim'
                          )
                        }
                      >
                        <item.icon className="shrink-0 w-[18px] h-[18px]" />
                        <span className="text-sm font-medium">{item.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        {/* Footer */}
        <SidebarFooter className="border-t border-white/10 p-3 space-y-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Link Account"
                onClick={() => setShowLinkModal(true)}
                className="h-10 rounded-lg bg-primary/20 border border-primary/30 text-primary-fixed-dim hover:bg-primary/30 transition-all font-semibold gap-2"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span className="text-sm">Link Account</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Sign out"
                onClick={handleLogout}
                className="h-10 rounded-lg text-white/50 hover:text-white hover:bg-white/10 transition-all gap-2"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span className="text-sm">Sign Out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <AddInstitutionModal
        open={showLinkModal}
        onOpenChange={setShowLinkModal}
        onSuccess={() => toast.success('Account linked successfully!')}
      />
    </>
  );
}
