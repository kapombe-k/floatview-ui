import { useEffect, useState, useMemo } from 'react';
import { Download } from 'lucide-react';
import { downloadXLSX } from '@/utils/export';
import { formatKES, formatDateTime } from '@/utils/formatters';
import { TransactionFilters as FiltersBar } from '@/components/transactions/TransactionFilters';
import { TransactionTable } from '@/components/transactions/TransactionTable';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { api } from '@/services/api';
import type { Transaction, TransactionFilters } from '@/types/models';

const PAGE_SIZE = 20;

const DEFAULT_FILTERS: TransactionFilters = {
  providers: [],
  direction: 'ALL',
  dateRange: 'month',
  search: '',
};

export function TransactionsPage() {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TransactionFilters>(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    api.transactions.list().then(data => {
      setAllTransactions(data);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    let txns = [...allTransactions];
    if (filters.providers.length > 0) {
      txns = txns.filter(t => filters.providers.includes(t.provider));
    }
    if (filters.direction !== 'ALL') {
      txns = txns.filter(t => t.direction === filters.direction);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      txns = txns.filter(
        t =>
          t.description.toLowerCase().includes(q) ||
          (t.counterpartyName?.toLowerCase().includes(q) ?? false),
      );
    }
    return txns;
  }, [allTransactions, filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalCredits = filtered.filter(t => t.direction === 'CREDIT').reduce((sum, t) => sum + t.amount, 0);
  const totalDebits = filtered.filter(t => t.direction === 'DEBIT').reduce((sum, t) => sum + t.amount, 0);
  const netFlow = totalCredits - totalDebits;

  const handleFiltersChange = (f: TransactionFilters) => {
    setFilters(f);
    setPage(1);
  };

  const handleExport = () => {
    setIsExporting(true);
    try {
      const rows = filtered.map(t => ({
        'Date': formatDateTime(t.transactionTime),
        'Provider': t.provider,
        'Type': t.direction,
        'Amount (KES)': t.amount,
        'Balance After (KES)': t.balanceAfter ?? '',
        'Counterparty': t.counterpartyName ?? '',
        'Description': t.description,
        'Category': t.category,
        'Reference': t.externalRef,
      }));
      downloadXLSX(
        `transactions-${new Date().toISOString().split('T')[0]}`,
        [{ name: 'Transactions', rows }],
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto w-full">
      {/* HERO SECTION */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1E1B18] to-[#3D2E1E] p-0">
        <div className="absolute right-0 top-0 translate-x-1/4 -translate-y-1/4">
          <div className="w-[400px] h-[400px] rounded-full border border-primary opacity-[0.08]"></div>
          <div className="absolute inset-0 w-[300px] h-[300px] rounded-full border border-primary opacity-[0.12] translate-x-4 translate-y-4"></div>
        </div>
        <div className="relative z-10 p-8 flex justify-between items-start">
          <div>
            <p className="label text-primary-fixed-dim text-sm tracking-[0.2em]">UNIFIED LEDGER</p>
            <h1 className="headline text-4xl lg:text-5xl font-bold text-white mt-2">ALL TRANSACTIONS</h1>
          </div>
          <Button
            onClick={handleExport}
            disabled={isExporting || filtered.length === 0}
            className="bg-primary hover:bg-primary/90 text-white transition-all hover:-translate-y-0.5 gap-2"
          >
            <Download size={16} />
            {isExporting ? 'EXPORTING…' : 'EXPORT XLSX'}
          </Button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant">
            <p className="label text-on-surface/60 text-xs tracking-widest">TOTAL INFLOW</p>
            <p className="label text-secondary text-2xl font-bold mt-2">{formatKES(totalCredits)}</p>
            <p className="text-on-surface/40 text-[10px] mt-1">+{filtered.filter(t => t.direction === 'CREDIT').length} transactions</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant">
            <p className="label text-on-surface/60 text-xs tracking-widest">TOTAL OUTFLOW</p>
            <p className="label text-tertiary text-2xl font-bold mt-2">{formatKES(totalDebits)}</p>
            <p className="text-on-surface/40 text-[10px] mt-1">-{filtered.filter(t => t.direction === 'DEBIT').length} transactions</p>
          </div>
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant">
            <p className="label text-on-surface/60 text-xs tracking-widest">NET FLOW</p>
            <p className={`label text-2xl font-bold mt-2 ${netFlow >= 0 ? 'text-secondary' : 'text-tertiary'}`}>
              {formatKES(Math.abs(netFlow))}
            </p>
            <p className="text-on-surface/40 text-[10px] mt-1">{netFlow >= 0 ? '↗ Positive' : '↘ Negative'}</p>
          </div>
        </div>
      )}

      {/* FILTERS & TABLE */}
      {loading ? (
        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 w-full rounded-lg" />)}
        </div>
      ) : (
        <>
          <FiltersBar
            filters={filters}
            onChange={handleFiltersChange}
            totalCount={allTransactions.length}
            filteredCount={filtered.length}
          />

          <div className="pt-4">
            <TransactionTable transactions={paginated} />
          </div>

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    aria-disabled={page === 1}
                    className={page === 1 ? 'pointer-events-none opacity-40' : 'cursor-pointer'}
                  />
                </PaginationItem>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <PaginationItem key={pageNum}>
                      <PaginationLink
                        isActive={pageNum === page}
                        onClick={() => setPage(pageNum)}
                        className="cursor-pointer"
                      >
                        {pageNum}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    aria-disabled={page === totalPages}
                    className={page === totalPages ? 'pointer-events-none opacity-40' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}
