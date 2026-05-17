import { useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FilterModal } from '@/components/modals/FilterModal';
import type { TransactionFilters } from '@/types/models';
import type { Provider } from '@/types/enums';

const ALL_PROVIDERS: Provider[] = ['MPESA', 'EQUITY', 'KCB', 'ABSA'];

interface Props {
  filters: TransactionFilters;
  onChange: (f: TransactionFilters) => void;
  totalCount: number;
  filteredCount: number;
}

export function TransactionFilters({ filters, onChange, totalCount, filteredCount }: Props) {
  const [showFilterModal, setShowFilterModal] = useState(false);

  const clearAll = () => onChange({
    providers: [],
    direction: 'ALL',
    dateRange: 'month',
    search: '',
  });

  const hasActiveFilters =
    filters.providers.length > 0 ||
    filters.direction !== 'ALL' ||
    filters.dateRange !== 'month' ||
    filters.search !== '';

  const activeFilterCount = 
    (filters.providers.length > 0 ? 1 : 0) +
    (filters.direction !== 'ALL' ? 1 : 0) +
    (filters.dateRange !== 'month' ? 1 : 0) +
    (filters.search !== '' ? 1 : 0);

  return (
    <>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface/40" />
            <Input
              placeholder="Search by name or description..."
              value={filters.search}
              onChange={e => onChange({ ...filters, search: e.target.value })}
              className="pl-9 h-10 bg-surface-container-lowest border-outline-variant text-on-surface placeholder:text-on-surface/40"
            />
            {filters.search && (
              <button
                onClick={() => onChange({ ...filters, search: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface/40 hover:text-on-surface"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Filter Button */}
          <Button
            onClick={() => setShowFilterModal(true)}
            variant="outline"
            className="border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-on-surface/5 gap-2"
          >
            <SlidersHorizontal size={14} />
            Filters
            {activeFilterCount > 0 && (
              <Badge className="bg-primary text-white ml-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]">
                {activeFilterCount}
              </Badge>
            )}
          </Button>

          {/* Clear All */}
          {hasActiveFilters && (
            <Button
              onClick={clearAll}
              variant="outline"
              className="border-outline-variant bg-surface-container-lowest text-on-surface/70 hover:bg-on-surface/5"
            >
              Clear All
            </Button>
          )}
        </div>

        {/* Active Filter Tags */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {filters.providers.length > 0 && (
              <Badge className="bg-primary/10 text-primary border border-primary/20">
                Providers: {filters.providers.join(', ')}
              </Badge>
            )}
            {filters.direction !== 'ALL' && (
              <Badge className="bg-primary/10 text-primary border border-primary/20">
                {filters.direction === 'CREDIT' ? '↗ Inflow' : '↘ Outflow'}
              </Badge>
            )}
            {filters.dateRange !== 'month' && (
              <Badge className="bg-primary/10 text-primary border border-primary/20">
                {filters.dateRange[0].toUpperCase() + filters.dateRange.slice(1)}
              </Badge>
            )}
          </div>
        )}

        {/* Summary */}
        <p className="text-xs text-on-surface/60">
          Showing <span className="font-medium text-on-surface">{filteredCount}</span> of{' '}
          <span className="font-medium text-on-surface">{totalCount}</span> transactions
        </p>
      </div>

      {/* Filter Modal */}
      <FilterModal
        open={showFilterModal}
        onOpenChange={setShowFilterModal}
        filters={filters}
        onApply={onChange}
      />
    </>
  );
}
