import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, Shield, Palette, Database, Wifi, User } from 'lucide-react';

const SECTIONS = [
  {
    icon: User,
    title: 'Profile',
    description: 'Manage your account name, email, and contact details.',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Choose which alerts and updates you receive.',
  },
  {
    icon: Shield,
    title: 'Security',
    description: 'Password, two-factor authentication, and active sessions.',
  },
  {
    icon: Wifi,
    title: 'Integrations',
    description: 'Connected provider APIs and webhook configurations.',
  },
  {
    icon: Palette,
    title: 'Appearance',
    description: 'Theme, display density, and currency formatting.',
  },
  {
    icon: Database,
    title: 'Data & Privacy',
    description: 'Export your data, manage retention, and privacy controls.',
  },
];

export function SettingsPage() {
  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E1B18] to-[#3D2E1E] p-8">
        <div className="pointer-events-none absolute right-0 top-0 translate-x-1/3 -translate-y-1/3">
          <div className="w-72 h-72 rounded-full border border-primary/10" />
          <div className="absolute inset-6 rounded-full border border-primary/10" />
        </div>
        <div className="relative z-10">
          <p className="label text-primary-fixed-dim text-xs tracking-[0.25em] mb-2 uppercase">Preferences</p>
          <h1 className="headline text-3xl lg:text-4xl font-bold text-white tracking-tight">Settings</h1>
          <p className="text-white/60 text-sm mt-2">Configure your FloatView workspace.</p>
        </div>
      </div>

      {/* SETTINGS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SECTIONS.map(({ icon: Icon, title, description }) => (
          <Card
            key={title}
            className="bg-surface-container-lowest border-outline-variant rounded-xl hover:shadow-md transition-all cursor-pointer group"
          >
            <CardHeader className="pb-2 pt-5 px-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                  <Icon size={17} className="text-primary" />
                </div>
                <CardTitle className="text-sm font-semibold text-on-surface">{title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <p className="text-xs text-on-surface/60 leading-relaxed">{description}</p>
              <p className="text-[10px] text-primary/60 mt-3 uppercase tracking-wider font-medium label">
                Coming soon
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
