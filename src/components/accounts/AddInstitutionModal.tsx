import { useState } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { getProviderLabel } from '@/utils/formatters';
import { api } from '@/services/api';
import { toast } from 'sonner';
import type { Provider } from '@/types/enums';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PROVIDERS: Provider[] = ['MPESA', 'EQUITY', 'KCB', 'ABSA'];

const PROVIDER_FIELDS: Record<Provider, Array<{ key: string; label: string; placeholder: string; sensitive?: boolean }>> = {
  MPESA: [
    { key: 'shortcode', label: 'Till / Paybill Number', placeholder: '174521' },
    { key: 'consumerKey', label: 'Consumer Key', placeholder: 'Daraja consumer key', sensitive: true },
    { key: 'consumerSecret', label: 'Consumer Secret', placeholder: 'Daraja consumer secret', sensitive: true },
    { key: 'initiatorName', label: 'Initiator Name', placeholder: 'testapi' },
    { key: 'securityCredential', label: 'Security Credential', placeholder: 'Encrypted credential', sensitive: true },
  ],
  EQUITY: [
    { key: 'accountNumber', label: 'Account Number', placeholder: '0103xxxxxxx91' },
    { key: 'apiKey', label: 'Jenga API Key', placeholder: 'Jenga API key', sensitive: true },
    { key: 'consumerSecret', label: 'Consumer Secret', placeholder: 'Consumer secret', sensitive: true },
    { key: 'merchantCode', label: 'Merchant Code', placeholder: 'Merchant code' },
  ],
  KCB: [
    { key: 'accountNumber', label: 'Account Number', placeholder: '1102xxxxxxx43' },
    { key: 'clientId', label: 'Client ID', placeholder: 'KCB Client ID', sensitive: true },
    { key: 'clientSecret', label: 'Client Secret', placeholder: 'KCB Client Secret', sensitive: true },
  ],
  ABSA: [
    { key: 'accountNumber', label: 'Account Number', placeholder: '2600xxxxxxx22' },
    { key: 'clientId', label: 'Client ID', placeholder: 'ABSA Client ID', sensitive: true },
    { key: 'clientSecret', label: 'Client Secret', placeholder: 'ABSA Client Secret', sensitive: true },
  ],
};

export function AddInstitutionModal({ open, onClose, onSuccess }: Props) {
  const [step, setStep] = useState<'select' | 'credentials' | 'success'>('select');
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const [credentials, setCredentials] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setStep('select');
    setSelectedProvider(null);
    setCredentials({});
    setLoading(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSelectProvider = (p: Provider) => {
    setSelectedProvider(p);
    setCredentials({});
    setStep('credentials');
  };

  const handleSubmit = async () => {
    if (!selectedProvider) return;
    setLoading(true);
    try {
      await api.accounts.link({ provider: selectedProvider, ...credentials });
      setStep('success');
      setTimeout(() => {
        handleClose();
        onSuccess();
        toast.success(`${getProviderLabel(selectedProvider)} account linked successfully!`);
      }, 1500);
    } catch {
      toast.error('Failed to link account. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fields = selectedProvider ? PROVIDER_FIELDS[selectedProvider] : [];
  const allFilled = fields.every(f => (credentials[f.key] ?? '').trim().length > 0);

  return (
    <Dialog open={open} onOpenChange={open => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">
            {step === 'select' ? 'Add Institution' : step === 'credentials' && selectedProvider ? `Link ${getProviderLabel(selectedProvider)}` : 'Account Linked!'}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {step === 'select' ? 'Choose the provider you want to connect' : step === 'credentials' ? 'Enter your API credentials. They are encrypted before storage.' : ''}
          </DialogDescription>
        </DialogHeader>

        {step === 'select' && (
          <div className="grid grid-cols-2 gap-3 py-2">
            {PROVIDERS.map(p => (
              <button
                key={p}
                onClick={() => handleSelectProvider(p)}
                className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-accent transition-all text-left"
              >
                <ProviderIcon provider={p} size="sm" />
                <div>
                  <p className="text-xs font-semibold">{getProviderLabel(p)}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {p === 'MPESA' ? 'Daraja API' : p === 'EQUITY' ? 'Jenga API' : 'Open Banking'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {step === 'credentials' && selectedProvider && (
          <div className="py-2 space-y-3">
            {fields.map(field => (
              <div key={field.key} className="space-y-1.5">
                <Label className="text-xs font-medium">{field.label}</Label>
                <Input
                  type={field.sensitive ? 'password' : 'text'}
                  placeholder={field.placeholder}
                  value={credentials[field.key] ?? ''}
                  onChange={e => setCredentials(c => ({ ...c, [field.key]: e.target.value }))}
                  className="h-8 text-xs font-mono"
                  disabled={loading}
                />
              </div>
            ))}

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep('select')}
                className="text-xs"
                disabled={loading}
              >
                Back
              </Button>
              <Button
                size="sm"
                onClick={handleSubmit}
                disabled={!allFilled || loading}
                className="flex-1 text-xs"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin mr-1.5" style={{ width: 12, height: 12 }} />
                    Validating…
                  </>
                ) : 'Link Account'}
              </Button>
            </div>

            <p className="text-[10px] text-muted-foreground text-center">
              🔒 Credentials encrypted with AES-256-GCM before storage
            </p>
          </div>
        )}

        {step === 'success' && (
          <div className="flex flex-col items-center py-6 gap-3">
            <CheckCircle2 style={{ width: 48, height: 48 }} className="text-success" />
            <p className="text-sm font-medium text-foreground">Account linked successfully!</p>
            <p className="text-xs text-muted-foreground">Your credentials have been validated and encrypted.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
