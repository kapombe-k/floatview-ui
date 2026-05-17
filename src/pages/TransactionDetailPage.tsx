import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Copy, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { DirectionBadge } from '@/components/common/StatusBadge';
import { formatDateTime, getProviderLabel } from '@/utils/formatters';
import { api } from '@/services/api';
import type { Transaction } from '@/types/models';
import { toast } from 'sonner';

function DetailRow({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between py-2.5">
      <span className="text-xs text-muted-foreground w-36 shrink-0">{label}</span>
      <span className={`text-xs text-foreground text-right ${mono ? 'font-mono' : 'font-medium'}`}>
        {value}
      </span>
    </div>
  );
}

export function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    api.transactions.getById(id).then(tx => {
      setTransaction(tx ?? null);
      setLoading(false);
    });
  }, [id]);

  const copyRef = () => {
    if (!transaction) return;
    navigator.clipboard.writeText(transaction.externalRef);
    setCopied(true);
    toast.success('Reference copied');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-xl">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate(-1)}
        className="gap-1.5 mb-4 -ml-2 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft style={{ width: 14, height: 14 }} />
        Back to Transactions
      </Button>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : !transaction ? (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground text-sm">Transaction not found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Hero */}
          <Card className={`border-${transaction.direction === 'CREDIT' ? 'success' : 'destructive'}/20`}>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-4">
                <ProviderIcon provider={transaction.provider} size="lg" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{getProviderLabel(transaction.provider)}</p>
                  <DirectionBadge direction={transaction.direction} className="mt-1" />
                </div>
              </div>
              <CurrencyDisplay
                amount={transaction.amount}
                size="xl"
                variant={transaction.direction === 'CREDIT' ? 'credit' : 'debit'}
              />
              <p className="text-xs text-muted-foreground mt-1">{formatDateTime(transaction.transactionTime)}</p>
            </CardContent>
          </Card>

          {/* Details */}
          <Card>
            <CardHeader className="pb-0 pt-4 px-4">
              <CardTitle className="text-xs uppercase tracking-widest text-muted-foreground font-medium">
                Transaction Details
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <Separator className="mb-1" />

              <DetailRow label="Reference" value={transaction.externalRef} mono />
              <Separator />
              <DetailRow label="Category" value={transaction.category} />
              <Separator />
              <DetailRow label="Counterparty" value={transaction.counterpartyName ?? '—'} />
              {transaction.counterpartyId && (
                <>
                  <Separator />
                  <DetailRow label="Counterparty ID" value={transaction.counterpartyId} mono />
                </>
              )}
              <Separator />
              <DetailRow label="Description" value={transaction.description} />
              {transaction.balanceAfter !== undefined && (
                <>
                  <Separator />
                  <DetailRow
                    label="Balance After"
                    value={`KES ${transaction.balanceAfter.toLocaleString('en-KE', { minimumFractionDigits: 2 })}`}
                    mono
                  />
                </>
              )}
              <Separator />
              <DetailRow label="Currency" value={transaction.currency} />
              <Separator />
              <DetailRow label="Synced At" value={formatDateTime(transaction.syncedAt)} />
            </CardContent>
          </Card>

          {/* Actions */}
          <Button
            variant="outline"
            className="w-full gap-2 text-xs h-9"
            onClick={copyRef}
          >
            {copied ? <CheckCircle2 style={{ width: 13, height: 13 }} className="text-success" /> : <Copy style={{ width: 13, height: 13 }} />}
            {copied ? 'Reference Copied!' : 'Copy Transaction Reference'}
          </Button>
        </div>
      )}
    </div>
  );
}
