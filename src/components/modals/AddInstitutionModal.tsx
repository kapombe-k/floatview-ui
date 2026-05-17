import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle, Loader2, ChevronLeft } from 'lucide-react';
import { api } from '@/services/api';
import type { Provider } from '@/types/enums';

// ── Provider definitions ──────────────────────────────────────────────────────

interface ProviderDef {
  id: Provider;
  name: string;
  tagline: string;
  color: string;
  fields: FieldDef[];
}

interface FieldDef {
  key: string;
  label: string;
  placeholder: string;
  type?: 'text' | 'password';
  hint?: string;
}

const PROVIDERS: ProviderDef[] = [
  {
    id: 'MPESA',
    name: 'M-PESA',
    tagline: 'Safaricom Daraja API',
    color: '#4CAF50',
    fields: [
      { key: 'shortcode',       label: 'Business Shortcode',   placeholder: '174379',        hint: 'Your M-PESA till or paybill number' },
      { key: 'consumerKey',     label: 'Consumer Key',          placeholder: 'KGR5…',         type: 'password' },
      { key: 'consumerSecret',  label: 'Consumer Secret',       placeholder: 'xT7y…',         type: 'password' },
      { key: 'passkey',         label: 'Passkey (optional)',     placeholder: 'bfb27…',        type: 'password', hint: 'Required for STK Push only' },
    ],
  },
  {
    id: 'EQUITY',
    name: 'Equity Bank',
    tagline: 'Equity Jenga PEP API',
    color: '#8B1A1A',
    fields: [
      { key: 'merchantCode',    label: 'Merchant Code',          placeholder: '000001',        hint: 'Your Equity Jenga merchant code' },
      { key: 'apiKey',          label: 'API Key',                 placeholder: 'eq-key-…',     type: 'password' },
      { key: 'consumerSecret',  label: 'Consumer Secret',         placeholder: 'eq-sec-…',     type: 'password' },
    ],
  },
  {
    id: 'KCB',
    name: 'KCB Bank',
    tagline: 'KCB Agent Banking API',
    color: '#003366',
    fields: [
      { key: 'accountNumber',   label: 'Agent Account Number',   placeholder: '1234567890' },
      { key: 'clientId',        label: 'Client ID',               placeholder: 'kcb-client-…', type: 'password' },
      { key: 'clientSecret',    label: 'Client Secret',           placeholder: 'kcb-sec-…',    type: 'password' },
    ],
  },
  {
    id: 'ABSA',
    name: 'ABSA Bank',
    tagline: 'ABSA Kenya Agency API',
    color: '#CC0000',
    fields: [
      { key: 'accountNumber',   label: 'Agent Account Number',   placeholder: '9876543210' },
      { key: 'clientId',        label: 'Client ID',               placeholder: 'absa-id-…',    type: 'password' },
      { key: 'clientSecret',    label: 'Client Secret',           placeholder: 'absa-sec-…',   type: 'password' },
    ],
  },
];

// ── Component ─────────────────────────────────────────────────────────────────

type Step = 'select' | 'credentials' | 'connecting' | 'success' | 'error';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AddInstitutionModal({ open, onOpenChange, onSuccess }: Props) {
  const [step, setStep] = useState<Step>('select');
  const [provider, setProvider] = useState<ProviderDef | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reset = () => {
    setStep('select');
    setProvider(null);
    setFields({});
    setErrorMsg(null);
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const selectProvider = (p: ProviderDef) => {
    const initial = Object.fromEntries(p.fields.map(f => [f.key, '']));
    setProvider(p);
    setFields(initial);
    setErrorMsg(null);
    setStep('credentials');
  };

  const setField = (key: string, value: string) =>
    setFields(prev => ({ ...prev, [key]: value }));

  const handleConnect = async () => {
    if (!provider) return;

    const missing = provider.fields
      .filter(f => !f.hint?.includes('optional'))
      .find(f => !fields[f.key]?.trim());

    if (missing) {
      setErrorMsg(`${missing.label} is required`);
      return;
    }

    setStep('connecting');
    setErrorMsg(null);

    try {
      await api.accounts.link({ provider: provider.id, ...fields });
      setStep('success');
      setTimeout(() => {
        handleOpenChange(false);
        onSuccess?.();
      }, 1800);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Connection failed';
      setErrorMsg(msg);
      setStep('error');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="bg-surface-container-lowest border border-outline-variant/20 rounded-2xl max-w-md shadow-ambient p-0 overflow-hidden">
        {/* Coloured top bar for selected provider */}
        <div
          className="h-1 w-full transition-colors duration-300"
          style={{ backgroundColor: provider?.color ?? '#8b4c00' }}
        />

        <div className="p-6">
          <DialogHeader className="mb-5">
            <DialogTitle className="headline text-lg font-bold text-on-surface">
              Link Financial Account
            </DialogTitle>
            <DialogDescription className="text-on-surface-variant text-sm">
              {step === 'select'      && 'Choose a provider to connect to FloatView'}
              {step === 'credentials' && `Enter your ${provider?.name} API credentials`}
              {step === 'connecting'  && 'Verifying credentials with the provider…'}
              {step === 'success'     && `${provider?.name} linked successfully!`}
              {step === 'error'       && 'Could not connect. Check your credentials and try again.'}
            </DialogDescription>
          </DialogHeader>

          {/* ── STEP 1: SELECT PROVIDER ─────────────────────────────── */}
          {step === 'select' && (
            <div className="space-y-2">
              {PROVIDERS.map(p => (
                <button
                  key={p.id}
                  onClick={() => selectProvider(p)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-outline-variant/30 hover:border-outline-variant hover:bg-surface-container-low transition-all text-left group"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold label shrink-0"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.id[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-on-surface">{p.name}</p>
                    <p className="text-xs text-on-surface-variant">{p.tagline}</p>
                  </div>
                  <span className="text-on-surface-variant/40 group-hover:text-on-surface-variant transition-colors text-lg">→</span>
                </button>
              ))}
            </div>
          )}

          {/* ── STEP 2: CREDENTIALS ─────────────────────────────────── */}
          {step === 'credentials' && provider && (
            <div className="space-y-4">
              {provider.fields.map(field => (
                <div key={field.key} className="space-y-1.5">
                  <Label className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                    {field.label}
                  </Label>
                  <Input
                    type={field.type ?? 'text'}
                    placeholder={field.placeholder}
                    value={fields[field.key] ?? ''}
                    onChange={e => setField(field.key, e.target.value)}
                    className="h-10 bg-surface-container-low border-outline-variant/40 text-on-surface placeholder:text-on-surface-variant/40 focus-visible:ring-primary/40"
                  />
                  {field.hint && (
                    <p className="text-[10px] text-on-surface-variant/60 ml-0.5">{field.hint}</p>
                  )}
                </div>
              ))}

              {errorMsg && (
                <div className="flex gap-2 p-3 bg-tertiary/10 border border-tertiary/20 rounded-lg">
                  <AlertCircle size={15} className="text-tertiary shrink-0 mt-0.5" />
                  <p className="text-xs text-tertiary">{errorMsg}</p>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setStep('select')}
                  className="gap-1.5 border-outline-variant text-on-surface-variant hover:text-on-surface"
                >
                  <ChevronLeft size={15} />
                  Back
                </Button>
                <Button
                  onClick={handleConnect}
                  className="flex-1 bg-primary text-on-primary hover:bg-primary/90 gap-2"
                >
                  Test & Connect
                </Button>
              </div>
            </div>
          )}

          {/* ── STEP 3: CONNECTING ──────────────────────────────────── */}
          {step === 'connecting' && (
            <div className="flex flex-col items-center justify-center py-10 gap-4">
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${provider?.color}20` }}
              >
                <Loader2
                  className="w-7 h-7 animate-spin"
                  style={{ color: provider?.color }}
                />
              </div>
              <div className="text-center">
                <p className="font-semibold text-on-surface text-sm">Connecting to {provider?.name}</p>
                <p className="text-xs text-on-surface-variant mt-1">This takes a few seconds…</p>
              </div>
            </div>
          )}

          {/* ── STEP 4: SUCCESS ─────────────────────────────────────── */}
          {step === 'success' && (
            <div className="flex flex-col items-center justify-center py-10 gap-4">
              <div className="w-14 h-14 rounded-full bg-secondary/10 flex items-center justify-center">
                <CheckCircle className="w-7 h-7 text-secondary" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-on-surface">{provider?.name} connected!</p>
                <p className="text-xs text-on-surface-variant mt-1">Your account is now being monitored.</p>
              </div>
            </div>
          )}

          {/* ── STEP 5: ERROR ───────────────────────────────────────── */}
          {step === 'error' && (
            <div className="space-y-4">
              <div className="flex flex-col items-center py-6 gap-3">
                <div className="w-12 h-12 rounded-full bg-tertiary/10 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-tertiary" />
                </div>
                <p className="text-sm text-on-surface-variant text-center">{errorMsg}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep('select')} className="flex-1 border-outline-variant">
                  Start Over
                </Button>
                <Button onClick={() => setStep('credentials')} className="flex-1 bg-primary text-on-primary hover:bg-primary/90">
                  Try Again
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
