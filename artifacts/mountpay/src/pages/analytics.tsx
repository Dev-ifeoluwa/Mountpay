import { Layout } from "@/components/layout";
import { useGetSpendingAnalytics } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { Loader2, ArrowUpRight, ArrowDownLeft, Activity, Target } from "lucide-react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function Analytics() {
  const { data: analytics, isLoading } = useGetSpendingAnalytics();

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="animate-spin text-primary w-12 h-12" />
        </div>
      </Layout>
    );
  }

  const hasData = analytics && (analytics.totalSpent > 0 || analytics.totalReceived > 0);

  return (
    <Layout>
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="max-w-6xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-display font-bold text-white">Financial Analytics</h1>
          <p className="text-muted-foreground mt-1">Insights into your spending and saving habits.</p>
        </header>

        {/* Summary Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <div className="glass-card p-6 rounded-3xl border-t border-red-500/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
                <ArrowUpRight size={20} />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(analytics?.totalSpent || 0)}</p>
          </div>
          
          <div className="glass-card p-6 rounded-3xl border-t border-green-500/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center">
                <ArrowDownLeft size={20} />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Total Received</p>
            </div>
            <p className="text-2xl font-bold text-white">{formatCurrency(analytics?.totalReceived || 0)}</p>
          </div>

          <div className="glass-card p-6 rounded-3xl border-t border-blue-500/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                <Activity size={20} />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Savings Rate</p>
            </div>
            <p className="text-2xl font-bold text-white">{analytics?.savingsRate?.toFixed(1) || 0}%</p>
          </div>

          <div className="glass-card p-6 rounded-3xl border-t border-purple-500/20">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <Target size={20} />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Top Category</p>
            </div>
            <p className="text-xl font-bold text-white capitalize truncate">{analytics?.topCategory?.category || 'None'}</p>
          </div>
        </div>

        {!hasData ? (
          <div className="glass-panel p-16 rounded-3xl text-center flex flex-col items-center">
            <BarChart3 size={48} className="text-muted-foreground mb-4 opacity-50" />
            <h3 className="text-xl font-semibold text-white mb-2">Not enough data</h3>
            <p className="text-muted-foreground">Make some transactions to see your financial insights here.</p>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Chart Section */}
            <div className="lg:col-span-2 glass-panel p-6 md:p-8 rounded-3xl">
              <h3 className="font-semibold text-lg text-white mb-6">Monthly Trend</h3>
              <div className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.monthlyTrend} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="month" stroke="#ffffff50" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis stroke="#ffffff50" tick={{ fill: '#ffffff80', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(value) => `₦${value/1000}k`} />
                    <Tooltip 
                      cursor={{ fill: '#ffffff05' }}
                      contentStyle={{ backgroundColor: 'hsl(222 47% 8%)', borderColor: 'hsl(215 28% 17%)', borderRadius: '12px', color: '#fff' }}
                      formatter={(val: number) => formatCurrency(val)}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="received" name="Income" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="spent" name="Expenses" fill="hsl(350 89% 60%)" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Categories Section */}
            <div className="glass-card p-6 md:p-8 rounded-3xl flex flex-col">
              <h3 className="font-semibold text-lg text-white mb-6">Spending by Category</h3>
              <div className="flex-1 space-y-6 overflow-y-auto pr-2">
                {analytics?.categories.map((cat) => (
                  <div key={cat.category} className="space-y-2">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="font-medium text-white capitalize">{cat.category}</p>
                        <p className="text-xs text-muted-foreground">{cat.count} transactions</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-white">{formatCurrency(cat.amount)}</p>
                        <p className="text-xs text-muted-foreground">{cat.percentage.toFixed(1)}%</p>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ width: `${cat.percentage}%`, backgroundColor: cat.color || 'hsl(239 84% 67%)' }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </Layout>
  );
}

// Just importing the icon here for the empty state
import { BarChart3 } from "lucide-react";