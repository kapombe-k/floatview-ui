import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';
import type { TransactionFilters } from '@/types/models';
import type { Provider, TransactionDirection } from '@/types/enums';

interface FilterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: TransactionFilters;
  onApply: (filters: TransactionFilters) => void;
}

export function FilterModal({ open, onOpenChange, filters, onApply }: FilterModalProps) {
  const [localFilters, setLocalFilters] = useState<TransactionFilters>(filters);

  const providers: Provider[] = ['MPESA', 'EQUITY', 'KCB', 'ABSA'];

  const handleToggleProvider = (provider: Provider) => {
    setLocalFilters(prev => ({
      ...prev,
      providers: prev.providers.includes(provider)
        ? prev.providers.filter(p => p !== provider)
        : [...prev.providers, provider],
    }));
  };

  const handleReset = () => {
    setLocalFilters({
      providers: [],
      direction: 'ALL',
      dateRange: 'month',
      search: '',
    });
  };

  const handleApply = () => {
    onApply(localFilters);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-surface-container-lowest border-outline-variant rounded-xl max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-on-surface">Filter Transactions</DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-6 max-h-96 overflow-y-auto">
          {/* SEARCH */}
          <div>
            <Label className="text-on-surface/80 label text-xs uppercase">Search</Label>
            <Input
              type="text"
              placeholder="Search by name, description..."
              value={localFilters.search}
              onChange={e => setLocalFilters(prev => ({ ...prev, search: e.target.value }))}
              className="mt-2 bg-surface border-outline-variant text-on-surface placeholder:text-on-surface/40"
            />
          </div>

          {/* PROVIDER FILTER */}
          <div>
            <Label className="text-on-surface/80 label text-xs uppercase mb-3 block">Providers</Label>
            <div className="space-y-2">
              {providers.map(provider => (
                <div key={provider} className="flex items-center gap-2 p-3 border border-outline-variant/40 rounded-lg hover:bg-on-surface/[0.02] cursor-pointer">
                  <Checkbox
                    checked={localFilters.providers.includes(provider)}
                    onCheckedChange={() => handleToggleProvider(provider)}
                    className="rounded-sm"
                  />
                  <label className="text-sm text-on-surface cursor-pointer flex-1">{provider}</label>
                </div>
              ))}
            </div>
          </div>

          {/* DIRECTION FILTER */}
          <div>
            <Label className="text-on-surface/80 label text-xs uppercase">Direction</Label>
            <Select value={localFilters.direction} onValueChange={value => setLocalFilters(prev => ({ ...prev, direction: value as TransactionDirection | 'ALL' }))}>
              <SelectTrigger className="mt-2 bg-surface border-outline-variant text-on-surface">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-container-lowest border-outline-variant">
                <SelectItem value="ALL">All Transactions</SelectItem>
                <SelectItem value="CREDIT">Inflow (Credits)</SelectItem>
                <SelectItem value="DEBIT">Outflow (Debits)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* DATE RANGE FILTER */}
          <div>
            <Label className="text-on-surface/80 label text-xs uppercase">Date Range</Label>
            <Select value={localFilters.dateRange} onValueChange={value => setLocalFilters(prev => ({ ...prev, dateRange: value as any }))}>
              <SelectTrigger className="mt-2 bg-surface border-outline-variant text-on-surface">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-surface-container-lowest border-outline-variant">
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="yesterday">Yesterday</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* AMOUNT RANGE */}
          <div>
            <Label className="text-on-surface/80 label text-xs uppercase">Amount Range (KES)</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <Input
                type="number"
                placeholder="Min"
                value={localFilters.minAmount || ''}
                onChange={e => setLocalFilters(prev => ({ ...prev, minAmount: e.target.value ? parseFloat(e.target.value) : undefined }))}
                className="bg-surface border-outline-variant text-on-surface placeholder:text-on-surface/40"
              />
              <Input
                type="number"
                placeholder="Max"
                value={localFilters.maxAmount || ''}
                onChange={e => setLocalFilters(prev => ({ ...prev, maxAmount: e.target.value ? parseFloat(e.target.value) : undefined }))}
                className="bg-surface border-outline-variant text-on-surface placeholder:text-on-surface/40"
              />
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex gap-2 border-t border-outline-variant pt-4">
          <Button
            onClick={handleReset}
            variant="outline"
            className="border-outline-variant text-on-surface/70 flex-1"
          >
            Reset
          </Button>
          <Button
            onClick={handleApply}
            className="bg-primary text-white hover:bg-primary/90 flex-1"
          >
            Apply Filters
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
