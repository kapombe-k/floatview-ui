import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';

export function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({
    shopName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const validate = (): string | null => {
    if (!form.shopName.trim()) return 'Shop name is required';
    if (!form.email.includes('@')) return 'Valid email is required';
    if (!/^(07|01)\d{8}$/.test(form.phone)) return 'Phone must be Kenyan format (07XX or 01XX)';
    if (form.password.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(form.password)) return 'Password needs an uppercase letter';
    if (!/[0-9]/.test(form.password)) return 'Password needs a number';
    if (form.password !== form.confirmPassword) return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validate();
    if (error) { toast.error(error); return; }
    setLoading(true);
    try {
      const user = await api.auth.register(form);
      login(user);
      toast.success('Account created! Welcome to FloatView.');
      navigate('/dashboard');
    } catch {
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface dot-grid flex items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative Corner Accents */}
      <div className="fixed top-0 left-0 w-32 h-32 border-t-[3px] border-l-[3px] border-primary/10 rounded-tl-xl pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-32 h-32 border-b-[3px] border-r-[3px] border-primary/10 rounded-br-xl pointer-events-none"></div>

      <main className="w-full max-w-[440px] z-10">
        {/* Brand Identity */}
        <div className="text-center mb-12">
          <h1 className="headline text-4xl font-extrabold tracking-[0.15em] text-on-surface mb-2">
            FLOATVIEW
          </h1>
          <p className="label text-sm text-on-surface-variant tracking-widest uppercase">
            Start Monitoring Today
          </p>
        </div>

        {/* Auth Container */}
        <div className="bg-surface-container-lowest rounded-xl shadow-ambient p-8 md:p-10 border border-outline-variant/10">
          {/* Tab Toggle */}
          <div className="flex p-1 bg-surface-container-low rounded-full mb-10">
            <Link
              to="/login"
              className="flex-1 py-3 text-sm font-semibold rounded-full text-on-surface-variant hover:text-on-surface transition-all text-center"
            >
              LOGIN
            </Link>
            <button className="flex-1 py-3 text-sm font-semibold rounded-full bg-primary text-on-primary transition-all">
              REGISTER
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Shop Name */}
            <div className="space-y-1.5">
              <Label htmlFor="shopName" className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-bold ml-1">
                Shop Name
              </Label>
              <div className="relative">
                <Input
                  id="shopName"
                  placeholder="Muthoni Agency"
                  value={form.shopName}
                  onChange={update('shopName')}
                  disabled={loading}
                  className="w-full h-12 px-4 bg-transparent border-b-2 border-outline-variant/20 focus:border-primary focus:ring-0 transition-colors placeholder:text-outline-variant/60 label text-on-surface rounded-none"
                />
                <span className="absolute right-2 top-3 text-outline-variant/40">🏪</span>
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="email" className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-bold ml-1">
                Email Address
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="you@shop.co.ke"
                  value={form.email}
                  onChange={update('email')}
                  autoComplete="email"
                  disabled={loading}
                  className="w-full h-12 px-4 bg-transparent border-b-2 border-outline-variant/20 focus:border-primary focus:ring-0 transition-colors placeholder:text-outline-variant/60 label text-on-surface rounded-none"
                />
                <span className="absolute right-2 top-3 text-outline-variant/40">@</span>
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label htmlFor="phone" className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-bold ml-1">
                Phone Number
              </Label>
              <div className="relative">
                <Input
                  id="phone"
                  type="tel"
                  placeholder="0712345678"
                  value={form.phone}
                  onChange={update('phone')}
                  disabled={loading}
                  className="w-full h-12 px-4 bg-transparent border-b-2 border-outline-variant/20 focus:border-primary focus:ring-0 transition-colors placeholder:text-outline-variant/60 label text-on-surface rounded-none"
                />
                <span className="absolute right-2 top-3 text-outline-variant/40">📱</span>
              </div>
              <p className="text-[10px] text-on-surface-variant ml-1">Kenyan format: 07XX or 01XX</p>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label htmlFor="password" className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-bold ml-1">
                Master Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={update('password')}
                  autoComplete="new-password"
                  disabled={loading}
                  className="w-full h-12 px-4 bg-transparent border-b-2 border-outline-variant/20 focus:border-primary focus:ring-0 transition-colors placeholder:text-outline-variant/60 label text-on-surface rounded-none pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-2 top-3 text-outline-variant/40 hover:text-on-surface-variant transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-bold ml-1">
                Confirm Password
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.confirmPassword}
                  onChange={update('confirmPassword')}
                  autoComplete="new-password"
                  disabled={loading}
                  className="w-full h-12 px-4 bg-transparent border-b-2 border-outline-variant/20 focus:border-primary focus:ring-0 transition-colors placeholder:text-outline-variant/60 label text-on-surface rounded-none pr-9"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(p => !p)}
                  className="absolute right-2 top-3 text-outline-variant/40 hover:text-on-surface-variant transition-colors"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </div>
            </div>

            {/* Action Group */}
            <div className="pt-4 flex flex-col gap-4">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-primary text-on-primary rounded-lg headline font-bold text-sm tracking-widest shadow-lg shadow-primary/10 hover:-translate-y-0.5 transition-transform flex items-center justify-center gap-2"
              >
                {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
                <span>→</span>
              </Button>

              <p className="text-center text-on-surface-variant text-xs">
                Already have an account?{' '}
                <Link to="/login" className="text-primary hover:underline font-semibold">
                  Sign In
                </Link>
              </p>
            </div>
          </form>
        </div>

        {/* Footnote */}
        <footer className="mt-10 text-center">
          <div className="flex items-center justify-center gap-4 mb-4 opacity-30">
            <div className="h-[1px] w-8 bg-on-surface"></div>
            <span className="text-[16px]">🔒</span>
            <div className="h-[1px] w-8 bg-on-surface"></div>
          </div>
          <p className="label text-[10px] text-on-surface-variant uppercase tracking-[0.2em] leading-relaxed">
            FloatView Kenyan Agent Portal <br />
            Secure Encrypted Node 012-B
          </p>
        </footer>
      </main>
    </div>
  );
}
