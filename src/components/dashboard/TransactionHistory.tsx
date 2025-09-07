import type { Transaction } from '@/lib/types';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface TransactionHistoryProps {
  transactions: Transaction[];
}

export default function TransactionHistory({ transactions }: TransactionHistoryProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Transaction History</h3>
      <ScrollArea className="h-[250px] pr-4">
        <div className="space-y-4">
          {transactions.map((tx, index) => (
            <div key={tx.id}>
              <div className="flex items-center gap-4 py-2">
                <div className={cn(
                  "rounded-full p-2 flex items-center justify-center",
                  tx.type === 'received' ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'
                )}>
                  {tx.type === 'received' ? (
                    <ArrowDownLeft className="h-5 w-5 text-green-600 dark:text-green-400" />
                  ) : (
                    <ArrowUpRight className="h-5 w-5 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium">
                    {tx.type === 'received' ? 'Received from' : 'Sent to'} {tx.counterparty}
                  </p>
                  <p className="text-sm text-muted-foreground">{tx.date}</p>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "font-bold",
                    tx.type === 'received' ? 'text-green-600 dark:text-green-400' : 'text-foreground'
                  )}>
                    {tx.type === 'received' ? '+' : '-'}{tx.amount.toFixed(2)} PTKN
                  </p>
                  <Badge
                    variant={
                      tx.status === 'Confirmed'
                        ? 'default'
                        : tx.status === 'Pending'
                        ? 'secondary'
                        : 'destructive'
                    }
                    className={cn(
                        "mt-1",
                        tx.status === 'Confirmed' && 'bg-green-500/20 text-green-700 border-transparent hover:bg-green-500/30 dark:bg-green-500/10 dark:text-green-400',
                        tx.status === 'Pending' && 'bg-yellow-500/20 text-yellow-700 border-transparent hover:bg-yellow-500/30 dark:bg-yellow-500/10 dark:text-yellow-400',
                    )}
                  >
                    {tx.status}
                  </Badge>
                </div>
              </div>
              {index < transactions.length - 1 && <Separator />}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
