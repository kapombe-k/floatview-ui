import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ProviderIcon } from '@/components/common/ProviderIcon';
import { CurrencyDisplay } from '@/components/common/CurrencyDisplay';
import { ArrowLeft, Download, Copy, CheckCircle, Clock } from 'lucide-react';
import { formatKES, formatDateTime } from '@/utils/formatters';
import { MOCK_TRANSACTIONS } from '@/utils/mockData';

export function TransactionDetailPagePremium() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const tx = MOCK_TRANSACTIONS.find(t => t.id === id);

  if (!tx) {
    return (
      <div className="max-w-4xl space-y-6">
        <Button onClick={() => navigate(-1)} variant="outline" className="gap-2">
          <ArrowLeft size={16} />
          Back
        </Button>
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardContent className="py-16 text-center">
            <p className="text-on-surface/60">Transaction not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const [date, time] = formatDateTime(tx.transactionTime).split(',');

  return (
    <div className="max-w-4xl space-y-6">
      {/* Back Button */}
      <Button onClick={() => navigate(-1)} variant="outline" className="gap-2">
        <ArrowLeft size={16} />
        Back to Transactions
      </Button>

      {/* Main Header Card */}
      <Card className="bg-gradient-to-r from-on-surface/5 to-on-surface/10 border-outline-variant rounded-xl overflow-hidden">
        <CardContent className="p-8">
          <div className="flex items-start justify-between">
            <div className="flex gap-4">
              <div className="p-3 bg-white/10 rounded-lg h-fit">
                <ProviderIcon provider={tx.provider} size="lg" />
              </div>
              <div>
                <p className="label text-on-surface/60 text-xs tracking-widest uppercase">Transaction ID</p>
                <p className="body-text text-on-surface text-lg font-medium mt-1">{tx.id}</p>
                <p className="label text-on-surface/60 text-xs mt-2">{tx.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="label text-on-surface/60 text-xs tracking-widest uppercase mb-2">Amount</p>
              <p className={`label text-4xl font-bold ${tx.direction === 'CREDIT' ? 'text-secondary' : 'text-tertiary'}`}>
                {tx.direction === 'CREDIT' ? '+' : '-'}{formatKES(tx.amount)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transaction Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left Column */}
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Transaction Details</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            <div className="py-3 border-b border-outline-variant/40">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Type</p>
              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                tx.direction === 'CREDIT'
                  ? 'bg-secondary/10 text-secondary'
                  : 'bg-tertiary/10 text-tertiary'
              }`}>
                {tx.direction === 'CREDIT' ? '↗ Inflow' : '↘ Outflow'}
              </span>
            </div>

            <div className="py-3 border-b border-outline-variant/40">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Category</p>
              <p className="text-sm font-medium text-on-surface">{tx.category}</p>
            </div>

            <div className="py-3 border-b border-outline-variant/40">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Provider</p>
              <p className="text-sm font-medium text-on-surface">{tx.provider}</p>
            </div>

            <div className="py-3 border-b border-outline-variant/40">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Currency</p>
              <p className="text-sm font-medium text-on-surface">{tx.currency}</p>
            </div>

            <div className="py-3">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Reference</p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-mono text-on-surface/80 break-all">{tx.externalRef}</p>
                <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                  <Copy size={14} />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Column */}
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Date & Time</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-4">
            <div className="py-3 border-b border-outline-variant/40">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Transaction Date</p>
              <p className="text-sm font-medium text-on-surface">{date}</p>
            </div>

            <div className="py-3 border-b border-outline-variant/40">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Time</p>
              <p className="text-sm font-medium text-on-surface">{time}</p>
            </div>

            <div className="py-3 border-b border-outline-variant/40">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Synced At</p>
              <p className="text-sm font-medium text-on-surface">{formatDateTime(tx.syncedAt)}</p>
            </div>

            <div className="py-3">
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Status</p>
              <div className="flex items-center gap-2 text-sm text-secondary">
                <CheckCircle size={14} />
                <span className="font-medium">Verified</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Counterparty Details */}
      {tx.counterpartyName && (
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs uppercase tracking-widest text-on-surface/60 font-medium">Counterparty</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            <div>
              <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">Name</p>
              <p className="text-sm font-medium text-on-surface">{tx.counterpartyName}</p>
            </div>
            {tx.counterpartyId && (
              <div>
                <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-1 label">ID / Phone</p>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-mono text-on-surface/80">{tx.counterpartyId}</p>
                  <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                    <Copy size={14} />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Balance After */}
      {tx.balanceAfter !== undefined && (
        <Card className="bg-surface-container-lowest border-outline-variant rounded-xl border-t-4 border-t-primary">
          <CardContent className="p-6">
            <p className="text-xs text-on-surface/60 uppercase tracking-widest mb-2 label">Account Balance After</p>
            <p className="label text-3xl font-bold text-on-surface">{formatKES(tx.balanceAfter)}</p>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2 pt-4">
        <Button className="bg-primary text-white gap-2 flex-1 hover:-translate-y-0.5 transition-all">
          <Download size={16} />
          Download Receipt
        </Button>
        <Button variant="outline" className="border-outline-variant gap-2">
          <Copy size={16} />
          Copy Details
        </Button>
      </div>
    </div>
  );
}
