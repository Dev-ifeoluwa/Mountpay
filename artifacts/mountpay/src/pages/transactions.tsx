import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetTransactions } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { format } from "date-fns";
import { ArrowDownLeft, ArrowUpRight, Search, Download, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { GetTransactionsType } from "@workspace/api-client-react";

const tabs = [
  { id: 'all', label: 'All Transactions' },
  { id: GetTransactionsType.funding, label: 'Funding' },
  { id: GetTransactionsType.transfer_sent, label: 'Sent' },
  { id: GetTransactionsType.transfer_received, label: 'Received' },
  { id: GetTransactionsType.airtime, label: 'Airtime/Data' },
];

export default function Transactions() {
  const [activeTab, setActiveTab] = useState<string>('all');
  const typeParam = activeTab === 'all' ? undefined : activeTab as GetTransactionsType;
  
  const { data, isLoading } = useGetTransactions({ type: typeParam, limit: 50 });

  return (
    <Layout>
      <div className="space-y-8 h-full flex flex-col">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Transactions</h1>
            <p className="text-muted-foreground mt-1">Your full financial history.</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input placeholder="Search..." className="pl-10 w-full md:w-64 h-11 bg-white/5 border-white/10" />
            </div>
            <button className="h-11 w-11 flex items-center justify-center rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors">
              <Download size={18} />
            </button>
          </div>
        </header>

        <div className="flex overflow-x-auto pb-2 hide-scrollbar gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border ${
                activeTab === tab.id 
                  ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                  : 'bg-transparent border-white/10 text-muted-foreground hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="glass-panel rounded-3xl flex-1 overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-sm font-medium text-muted-foreground">
                  <th className="px-6 py-4 font-medium">Type</th>
                  <th className="px-6 py-4 font-medium">Description</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="w-8 h-8 bg-white/10 rounded-full"></div></td>
                      <td className="px-6 py-4"><div className="h-4 w-32 bg-white/10 rounded"></div></td>
                      <td className="px-6 py-4"><div className="h-4 w-24 bg-white/10 rounded"></div></td>
                      <td className="px-6 py-4"><div className="h-6 w-16 bg-white/10 rounded-full"></div></td>
                      <td className="px-6 py-4 text-right"><div className="h-4 w-20 bg-white/10 rounded ml-auto"></div></td>
                    </tr>
                  ))
                ) : data?.transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-muted-foreground">
                      No transactions found for this filter.
                    </td>
                  </tr>
                ) : (
                  data?.transactions.map((tx) => {
                    const isPositive = tx.type === 'funding' || tx.type === 'transfer_received';
                    return (
                      <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors group">
                        <td className="px-6 py-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            isPositive ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                          }`}>
                            {isPositive ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-white">
                             {tx.type === 'airtime' ? 'Airtime Purchase' : 
                              tx.type === 'funding' ? 'Wallet Top-up' : 
                              tx.type === 'transfer_sent' ? `To ${tx.receiverName}` : 
                              `From ${tx.senderName}`}
                          </p>
                          {tx.note && <p className="text-xs text-muted-foreground mt-0.5">{tx.note}</p>}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {format(new Date(tx.createdAt), 'MMM d, yyyy')}
                          <span className="block text-xs opacity-70">{format(new Date(tx.createdAt), 'h:mm a')}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${
                            tx.status === 'success' ? 'bg-success/10 border-success/20 text-success' :
                            tx.status === 'pending' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' :
                            'bg-destructive/10 border-destructive/20 text-destructive'
                          }`}>
                            {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                          </span>
                        </td>
                        <td className={`px-6 py-4 text-right font-semibold ${isPositive ? 'text-success' : 'text-foreground'}`}>
                          {isPositive ? '+' : '-'}{formatCurrency(tx.amount)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
