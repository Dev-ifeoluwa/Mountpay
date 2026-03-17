import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetWallet, useGetFxRates, useConvertCurrency } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowRightLeft, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

const convertSchema = z.object({
  amount: z.coerce.number().min(100, "Minimum amount is ₦100"),
  toCurrency: z.string().min(1, "Target currency required"),
});

type ConvertForm = z.infer<typeof convertSchema>;

export default function CurrencyConvert() {
  const { data: wallet } = useGetWallet();
  const { data: fxData, isLoading: isFxLoading } = useGetFxRates();
  const convertMut = useConvertCurrency();
  const { toast } = useToast();
  const [successData, setSuccessData] = useState<{amount: number, currency: string, newBalance: number} | null>(null);

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<ConvertForm>({
    resolver: zodResolver(convertSchema),
    defaultValues: {
      toCurrency: "USD"
    }
  });

  const watchAmount = watch("amount") || 0;
  const watchToCurrency = watch("toCurrency");

  const selectedRate = fxData?.rates.find(r => r.currency === watchToCurrency);
  
  // Calculate preview
  const fee = watchAmount * 0.015; // 1.5% fee
  const netAmount = watchAmount - fee;
  const convertedAmount = selectedRate ? netAmount / selectedRate.rate : 0; // NGN to Target

  const onSubmit = (data: ConvertForm) => {
    convertMut.mutate({ data: { fromCurrency: "NGN", toCurrency: data.toCurrency, amount: data.amount } }, {
      onSuccess: (res) => {
        toast({ title: "Conversion Successful", description: "Currency converted successfully." });
        setSuccessData({
          amount: res.convertedAmount,
          currency: res.toCurrency,
          newBalance: res.newBalance
        });
        reset();
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Conversion Failed", description: err.message || "An error occurred" });
      }
    });
  };

  return (
    <Layout>
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-display font-bold text-white">FX Currency Convert</h1>
          <p className="text-muted-foreground mt-1">Convert your NGN balance to foreign currencies instantly.</p>
        </header>

        {/* Live Ticker */}
        <div className="glass-card p-4 rounded-2xl flex items-center gap-4 overflow-x-auto whitespace-nowrap hide-scrollbar">
          <div className="flex items-center gap-2 text-primary font-medium px-4 border-r border-white/10">
            <TrendingUp size={18} />
            <span>Live Rates</span>
          </div>
          {isFxLoading ? (
             <div className="flex gap-4 animate-pulse">
                {[1,2,3,4].map(i => <div key={i} className="h-8 w-24 bg-white/10 rounded-full" />)}
             </div>
          ) : (
            <div className="flex gap-4">
              {fxData?.rates.map(rate => (
                <div key={rate.currency} className="flex items-center gap-2 bg-white/5 px-4 py-1.5 rounded-full border border-white/10">
                  <span className="text-lg">{rate.flag}</span>
                  <span className="font-semibold text-white">{rate.currency}</span>
                  <span className="text-muted-foreground">₦{rate.rate.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-panel p-8 rounded-3xl">
            {successData ? (
              <div className="text-center py-8 space-y-6">
                <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto">
                  <ArrowRightLeft className="text-success w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">Conversion Successful!</h3>
                  <p className="text-muted-foreground">You got</p>
                  <p className="text-4xl font-display font-bold text-success mt-2">
                    {successData.amount.toFixed(2)} {successData.currency}
                  </p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-sm text-muted-foreground">New NGN Balance</p>
                  <p className="font-semibold text-white">{formatCurrency(successData.newBalance)}</p>
                </div>
                <Button onClick={() => setSuccessData(null)} className="w-full h-12">Convert More</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-medium text-muted-foreground">You Pay (NGN)</label>
                      <span className="text-xs text-muted-foreground">Bal: {formatCurrency(wallet?.balance || 0)}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-lg text-sm font-semibold">
                        <span>🇳🇬</span> NGN
                      </div>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        {...register("amount")} 
                        className={`text-2xl h-14 bg-transparent border-none text-right focus-visible:ring-0 ${errors.amount ? "text-destructive" : "text-white"}`}
                      />
                    </div>
                    {errors.amount && <p className="text-xs text-destructive text-right">{errors.amount.message}</p>}
                  </div>

                  <div className="flex justify-center -my-2 relative z-10">
                    <div className="w-10 h-10 bg-card border border-white/10 rounded-full flex items-center justify-center shadow-lg">
                      <ArrowRightLeft size={18} className="text-primary rotate-90" />
                    </div>
                  </div>

                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-sm font-medium text-muted-foreground">You Receive</label>
                      <span className="text-xs text-primary">Rate: 1 {watchToCurrency} = ₦{selectedRate?.rate || 0}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <select 
                        {...register("toCurrency")} 
                        className="bg-white/10 border-none outline-none focus:ring-1 focus:ring-primary px-3 py-2 rounded-lg text-sm font-semibold text-white appearance-none"
                      >
                        {fxData?.rates.map(r => (
                          <option key={r.currency} value={r.currency} className="bg-card">{r.flag} {r.currency}</option>
                        ))}
                      </select>
                      <div className="flex-1 text-right text-2xl h-10 flex items-center justify-end font-semibold text-white overflow-hidden">
                        {selectedRate ? selectedRate.symbol : ""}{convertedAmount.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>

                <Button type="submit" size="lg" className="w-full h-14 text-lg" disabled={convertMut.isPending || !watchAmount || watchAmount <= 0}>
                  {convertMut.isPending ? <Loader2 className="animate-spin mr-2" size={20} /> : null}
                  Convert Currency
                </Button>
              </form>
            )}
          </div>

          <div className="glass-card p-8 rounded-3xl h-fit">
            <h3 className="font-semibold text-lg text-white mb-6">Conversion Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount to Convert</span>
                <span className="font-medium text-white">{formatCurrency(watchAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Transaction Fee (1.5%)</span>
                <span className="font-medium text-destructive">-{formatCurrency(fee)}</span>
              </div>
              <div className="w-full h-px bg-white/10 my-2"></div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Net Amount</span>
                <span className="font-medium text-white">{formatCurrency(netAmount > 0 ? netAmount : 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Exchange Rate</span>
                <span className="font-medium text-white">₦{selectedRate?.rate || 0} / {watchToCurrency}</span>
              </div>
              <div className="p-4 bg-primary/10 rounded-xl mt-4">
                <div className="flex justify-between items-center">
                  <span className="text-primary font-medium">Estimated Output</span>
                  <span className="text-xl font-bold text-primary">
                    {selectedRate?.symbol}{convertedAmount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Layout>
  );
}