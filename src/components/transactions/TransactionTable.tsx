import { useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { DirectionBadge } from '@/components/common/StatusBadge';
import { formatDateTime, getProviderColor } from '@/utils/formatters';
import type { Transaction } from '@/types/models';
import { ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

export function TransactionTable({ transactions }: Props) {
  const navigate = useNavigate();

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-on-surface/60 text-sm">No transactions match your filters</p>
        <p className="text-on-surface/40 text-xs mt-1">Try adjusting the filters above</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden bg-surface-container-lowest border border-outline-variant">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-b border-outline-variant">
            <TableHead className="text-[10px] uppercase tracking-widest text-on-surface/60 font-medium w-8 pl-4">
              Col
            </TableHead>
            <TableHead className="text-[10px] uppercase tracking-widest text-on-surface/60 font-medium">
              Type
            </TableHead>
            <TableHead className="text-[10px] uppercase tracking-widest text-on-surface/60 font-medium">
              Amount
            </TableHead>
            <TableHead className="text-[10px] uppercase tracking-widest text-on-surface/60 font-medium hidden md:table-cell">
              Counterparty
            </TableHead>
            <TableHead className="text-[10px] uppercase tracking-widest text-on-surface/60 font-medium hidden lg:table-cell">
              Description
            </TableHead>
            <TableHead className="text-[10px] uppercase tracking-widest text-on-surface/60 font-medium text-right pr-4">
              Date & Time
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((tx, idx) => (
            <TableRow
              key={tx.id}
              onClick={() => navigate(`/transactions/${tx.id}`)}
              className="cursor-pointer hover:bg-on-surface/[0.02] border-b border-outline-variant/40 group transition-colors"
            >
              <TableCell className="pl-4 py-4 w-10">
                <div className="flex items-center justify-center">
                  {tx.direction === 'CREDIT' ? (
                    <TrendingUp className="w-4 h-4 text-secondary" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-tertiary" />
                  )}
                </div>
              </TableCell>
              <TableCell className="py-4">
                <DirectionBadge direction={tx.direction} />
              </TableCell>
              <TableCell className="py-4">
                <CurrencyDisplay
                  amount={tx.amount}
                  size="sm"
                  variant={tx.direction === 'CREDIT' ? 'credit' : 'debit'}
                />
              </TableCell>
              <TableCell className="py-4 hidden md:table-cell">
                <div>
                  <p className="text-xs text-on-surface font-medium truncate max-w-32">
                    {tx.counterpartyName ?? '—'}
                  </p>
                  {tx.counterpartyId && (
                    <p className="text-[10px] text-on-surface/60 font-mono">{tx.counterpartyId}</p>
                  )}
                </div>
              </TableCell>
              <TableCell className="py-4 hidden lg:table-cell">
                <p className="text-xs text-on-surface/70 truncate max-w-48">{tx.description}</p>
              </TableCell>
              <TableCell className="py-4 text-right pr-4">
                <div className="flex items-center justify-end gap-1">
                  <div>
                    <p className="text-xs text-on-surface font-medium">{formatDateTime(tx.transactionTime).split(',')[1]?.trim()}</p>
                    <p className="text-[10px] text-on-surface/60">{formatDateTime(tx.transactionTime).split(',')[0]}</p>
                  </div>
                  <ChevronRight style={{ width: 14, height: 14 }} className="text-on-surface/30 group-hover:text-on-surface/60 transition-colors ml-1 shrink-0" />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
