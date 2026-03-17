import { Layout } from "@/components/layout";
import { useGetWallet, useGetTransactions, useGetMe } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, Send, Smartphone, ArrowDownLeft, ArrowUpRight, Clock, Activity } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';
import { format } from "date-fns";

export default function Dashboard() {
  const { data: user } = useGetMe();
  const { data: wallet, isLoading: isWalletLoading } = useGetWallet();
  const { data: transactionsData, isLoading: isTxLoading } = useGetTransactions({ limit: 5 });

  // Generate mock chart data for visual polish based on current balance
  const currentBal = wallet?.balance || 0;
  const mockChartData = Array.from({ length: 7 }).map((_, i) => ({
    day: `Day ${i + 1}`,
    balance: Math.max(0, currentBal - (6 - i) * (currentBal * 0.1 * Math.random()))
  }));

  return (
    <Layout>
      <div className="space-y-8">
        <header>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white">
            Good morning, {user?.name?.split(' ')[0] || 'User'}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">Here's your financial overview.</p>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Balance Card */}
          <div className="lg:col-span-2 glass-panel p-8 rounded-3xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 blur-[80px] rounded-full group-hover:bg-primary/30 transition-colors duration-500"></div>
            
            <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                <p className="text-muted-foreground font-medium flex items-center gap-2">
                  Total Balance <Activity size={16} className="text-primary" />
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  {isWalletLoading ? (
                    <div className="h-12 w-48 bg-white/10 rounded-lg animate-pulse" />
                  ) : (
                    <h2 className="text-5xl font-display font-bold text-white tracking-tight">
                      {formatCurrency(wallet?.balance || 0)}
                    </h2>
                  )}
                </div>
              </div>

              <div className="mt-12 flex flex-wrap gap-4">
                <Link href="/transfer">
                  <Button className="rounded-full px-6 gap-2">
                    <Send size={18} /> Send Money
                  </Button>
                </Link>
                <Link href="/transfer"> {/* Re-using transfer for fund modal in a real app, or link to specific flow */}
                  <Button variant="outline" className="rounded-full px-6 gap-2 bg-white/5">
                    <Plus size={18} /> Fund Wallet
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="glass-card p-6 rounded-3xl flex flex-col gap-4">
            <h3 className="font-semibold text-lg text-white mb-2">Quick Actions</h3>
            <Link href="/transfer" className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group">
              <div className="w-12 h-12 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Send size={20} />
              </div>
              <div>
                <p className="font-medium text-white">Transfer</p>
                <p className="text-xs text-muted-foreground">Send to anyone</p>
              </div>
            </Link>
            
            <Link href="/airtime" className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group">
              <div className="w-12 h-12 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Smartphone size={20} />
              </div>
              <div>
                <p className="font-medium text-white">Airtime & Data</p>
                <p className="text-xs text-muted-foreground">Top up instantly</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Chart Section */}
          <div className="lg:col-span-2 glass-card p-6 rounded-3xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-lg text-white">Balance Analytics</h3>
              <select className="bg-transparent border border-white/10 rounded-lg px-3 py-1 text-sm text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary">
                <option>Last 7 days</option>
              </select>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockChartData}>
                  <defs>
                    <linearGradient id="colorBal" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(239 84% 67%)" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(239 84% 67%)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(222 47% 8%)', borderColor: 'hsl(215 28% 17%)', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                    formatter={(val: number) => [formatCurrency(val), "Balance"]}
                  />
                  <Area type="monotone" dataKey="balance" stroke="hsl(239 84% 67%)" strokeWidth={3} fillOpacity={1} fill="url(#colorBal)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="glass-card p-6 rounded-3xl flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-lg text-white">Recent</h3>
              <Link href="/transactions" className="text-sm text-primary hover:underline">View all</Link>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
              {isTxLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 animate-pulse">
                    <div className="w-10 h-10 rounded-full bg-white/10" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-24 bg-white/10 rounded" />
                      <div className="h-3 w-16 bg-white/10 rounded" />
                    </div>
                  </div>
                ))
              ) : transactionsData?.transactions.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                  <Clock size={40} className="mb-2" />
                  <p>No recent activity</p>
                </div>
              ) : (
                transactionsData?.transactions.map((tx) => {
                  const isPositive = tx.type === 'funding' || tx.type === 'transfer_received';
                  return (
                    <div key={tx.id} className="flex items-center justify-between group cursor-default">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                          isPositive ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'
                        }`}>
                          {isPositive ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                        </div>
                        <div>
                          <p className="font-medium text-white text-sm">
                            {tx.type === 'airtime' ? 'Airtime Purchase' : 
                             tx.type === 'funding' ? 'Wallet Top-up' : 
                             tx.type === 'transfer_sent' ? `To ${tx.receiverName || 'User'}` : 
                             `From ${tx.senderName || 'User'}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(tx.createdAt), 'MMM d, h:mm a')}
                          </p>
                        </div>
                      </div>
                      <div className={`font-semibold text-sm ${isPositive ? 'text-success' : 'text-foreground'}`}>
                        {isPositive ? '+' : '-'}{formatCurrency(tx.amount)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
