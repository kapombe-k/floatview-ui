import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('agent@muthoni.co.ke');
  const [password, setPassword] = useState('Password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const user = await api.auth.login(email, password);
      login(user);
      toast.success(`Welcome back, ${user.shopName}!`);
      navigate('/dashboard');
    } catch {
      toast.error('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface dot-grid flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative corner accents */}
      <div className="fixed top-0 left-0 w-32 h-32 border-t-[3px] border-l-[3px] border-primary/10 rounded-tl-xl pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-32 h-32 border-b-[3px] border-r-[3px] border-primary/10 rounded-br-xl pointer-events-none" />

      <main className="w-full max-w-[440px] z-10">
        {/* Brand */}
        <div className="text-center mb-12">
          <h1 className="headline text-4xl font-extrabold tracking-[0.15em] text-on-surface mb-2">
            FLOATVIEW
          </h1>
          <p className="label text-sm text-on-surface-variant tracking-widest uppercase">
            Kenyan Agent Portal
          </p>
        </div>

        {/* Auth container */}
        <div className="bg-surface-container-lowest rounded-xl shadow-ambient p-8 md:p-10 border border-outline-variant/10">
          {/* Tab toggle */}
          <div className="flex p-1 bg-surface-container-low rounded-full mb-10">
            <button className="flex-1 py-3 text-sm font-semibold rounded-full bg-surface-container-lowest text-on-surface shadow-sm transition-all text-center label">
              SIGN IN
            </button>
            <Link
              to="/register"
              className="flex-1 py-3 text-sm font-semibold rounded-full text-on-surface-variant hover:text-on-surface transition-all text-center label"
            >
              REGISTER
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-bold ml-1"
              >
                Email Address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="agent@floatview.ke"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                  disabled={loading}
                  className="w-full h-14 px-4 bg-transparent border-0 border-b-2 border-outline-variant/20 focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-outline-variant/50 label text-on-surface rounded-none"
                />
                <span className="absolute right-2 top-4 text-outline-variant/40 pointer-events-none">@</span>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-bold ml-1"
              >
                Master Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={loading}
                  className="w-full h-14 px-4 pr-10 bg-transparent border-0 border-b-2 border-outline-variant/20 focus-visible:ring-0 focus-visible:border-primary transition-colors placeholder:text-outline-variant/50 label text-on-surface rounded-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-2 top-4 text-outline-variant/40 hover:text-on-surface-variant transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex flex-col gap-4">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-primary text-on-primary rounded-lg headline font-bold text-sm tracking-widest shadow-lg shadow-primary/10 hover:-translate-y-0.5 transition-transform"
              >
                {loading ? 'SIGNING IN…' : 'SIGN IN →'}
              </Button>
              <a
                href="#"
                className="text-center label text-[12px] text-on-surface-variant hover:text-primary transition-colors tracking-tight"
              >
                Forgot your security credentials?
              </a>
            </div>
          </form>
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center">
          <div className="flex items-center justify-center gap-4 mb-4 opacity-30">
            <div className="h-[1px] w-8 bg-on-surface" />
            <span className="text-[16px]">🔒</span>
            <div className="h-[1px] w-8 bg-on-surface" />
          </div>
          <p className="label text-[10px] text-on-surface-variant uppercase tracking-[0.2em] leading-relaxed">
            FloatView · Secure Encrypted Node 012-B
          </p>
        </footer>
      </main>
    </div>
  );
}
