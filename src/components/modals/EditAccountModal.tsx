import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import type { Account } from '@/types/models';

interface Props {
  open: boolean;
  account: Account;
  onClose: () => void;
  onSave: (updates: { nickname: string }) => void;
}

export function EditAccountModal({ open, account, onClose, onSave }: Props) {
  const [nickname, setNickname] = useState(account.nickname);

  const handleSave = () => {
    if (!nickname.trim()) return;
    onSave({ nickname: nickname.trim() });
    onClose();
  };

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setNickname(account.nickname);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="bg-surface-container-lowest border border-outline-variant/20 rounded-2xl max-w-sm shadow-ambient p-0 overflow-hidden">
        <div className="h-1 w-full bg-primary" />
        <div className="p-6">
          <DialogHeader className="mb-5">
            <div className="flex items-center gap-3 mb-2">
              <ProviderIcon provider={account.provider} size="sm" />
              <DialogTitle className="headline text-base font-bold text-on-surface">
                Edit Account
              </DialogTitle>
            </div>
            <DialogDescription className="text-on-surface-variant text-sm">
              Update the display name for this account.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Provider
              </Label>
              <p className="text-sm font-medium text-on-surface">{account.accountName}</p>
            </div>

            <div className="space-y-1.5">
              <Label className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Account Number
              </Label>
              <p className="text-sm font-mono text-on-surface/70">{account.accountNumber}</p>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="nickname"
                className="label text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold"
              >
                Nickname
              </Label>
              <Input
                id="nickname"
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                placeholder="e.g. Main Till"
                className="h-10 bg-surface-container-low border-outline-variant/40 text-on-surface focus-visible:ring-primary/40"
                onKeyDown={e => e.key === 'Enter' && handleSave()}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                variant="outline"
                onClick={onClose}
                className="border-outline-variant text-on-surface-variant hover:text-on-surface"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!nickname.trim() || nickname.trim() === account.nickname}
                className="flex-1 bg-primary text-on-primary hover:bg-primary/90"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
