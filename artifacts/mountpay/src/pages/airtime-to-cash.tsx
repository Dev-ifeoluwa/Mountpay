import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetWallet, useAirtimeToCash } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, RefreshCw, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import { AirtimeToCashRequestNetwork } from "@workspace/api-client-react";

const networks = [
  { id: AirtimeToCashRequestNetwork.MTN, color: "bg-yellow-500", label: "MTN", rate: 0.72 },
  { id: AirtimeToCashRequestNetwork.Airtel, color: "bg-red-500", label: "Airtel", rate: 0.70 },
  { id: AirtimeToCashRequestNetwork.Glo, color: "bg-green-500", label: "Glo", rate: 0.68 },
  { id: AirtimeToCashRequestNetwork['9mobile'], color: "bg-emerald-700", label: "9Mobile", rate: 0.65 },
];

const airtimeCashSchema = z.object({
  phoneNumber: z.string().min(10, "Valid phone number required"),
  amount: z.coerce.number().min(100, "Minimum amount is ₦100"),
  network: z.nativeEnum(AirtimeToCashRequestNetwork),
});

type AirtimeCashForm = z.infer<typeof airtimeCashSchema>;

export default function AirtimeToCash() {
  const { data: wallet } = useGetWallet();
  const convertMut = useAirtimeToCash();
  const { toast } = useToast();
  const [successData, setSuccessData] = useState<{amount: number, newBalance: number} | null>(null);

  const { register, handleSubmit, watch, setValue, formState: { errors }, reset } = useForm<AirtimeCashForm>({
    resolver: zodResolver(airtimeCashSchema),
    defaultValues: {
      network: AirtimeToCashRequestNetwork.MTN
    }
  });

  const selectedNetworkId = watch("network");
  const amount = watch("amount") || 0;
  
  const selectedNetwork = networks.find(n => n.id === selectedNetworkId);
  const expectedCash = amount * (selectedNetwork?.rate || 0);

  const onSubmit = (data: AirtimeCashForm) => {
    convertMut.mutate({ data }, {
      onSuccess: (res) => {
        toast({ title: "Conversion Processing", description: "Your airtime is being converted to cash." });
        setSuccessData({
          amount: res.creditedAmount,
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
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="max-w-3xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Airtime to Cash</h1>
            <p className="text-muted-foreground mt-1">Convert your unused airtime to wallet balance instantly.</p>
          </div>
          <div className="bg-white/5 p-4 rounded-xl border border-white/5 min-w-[200px]">
             <p className="text-sm text-muted-foreground mb-1">Wallet Balance</p>
             <p className="font-semibold text-2xl text-white">{formatCurrency(wallet?.balance || 0)}</p>
          </div>
        </header>

        {/* Rates Banner */}
        <div className="glass-card p-4 rounded-2xl flex flex-wrap items-center justify-center gap-6 border-orange-500/20 bg-gradient-to-r from-orange-500/5 to-transparent">
          <div className="font-semibold text-orange-400 flex items-center gap-2">
            <RefreshCw size={18} /> Conversion Rates:
          </div>
          {networks.map(net => (
            <div key={net.id} className="flex items-center gap-2">
               <div className={`w-3 h-3 rounded-full ${net.color}`}></div>
               <span className="text-white font-medium">{net.label}</span>
               <span className="text-muted-foreground text-sm">{(net.rate * 100)}%</span>
            </div>
          ))}
        </div>

        {successData ? (
          <div className="glass-panel p-10 rounded-3xl text-center max-w-md mx-auto">
            <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-success w-10 h-10" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Request Submitted</h3>
            <p className="text-muted-foreground mb-6">Your airtime is being processed.</p>
            <div className="bg-white/5 rounded-2xl p-6 mb-8 border border-white/5">
              <p className="text-4xl font-display font-bold text-success mb-2">
                +{formatCurrency(successData.amount)}
              </p>
              <p className="text-sm text-muted-foreground">Will be credited to your wallet</p>
            </div>
            <Button onClick={() => setSuccessData(null)} className="w-full h-12">Convert More Airtime</Button>
          </div>
        ) : (
          <div className="glass-panel p-8 rounded-3xl max-w-xl mx-auto relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-400 to-amber-500"></div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-3">
                <label className="text-sm font-medium text-foreground ml-1">Select Network</label>
                <div className="grid grid-cols-4 gap-3">
                  {networks.map((net) => (
                    <button
                      key={net.id}
                      type="button"
                      onClick={() => setValue("network", net.id)}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                        selectedNetworkId === net.id 
                          ? 'border-orange-500 bg-orange-500/10' 
                          : 'border-white/5 bg-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full ${net.color} mb-2`}></div>
                      <span className="text-xs font-semibold text-white">{net.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground ml-1">Phone Number to send airtime from</label>
                <Input 
                  type="tel" 
                  placeholder="08012345678" 
                  {...register("phoneNumber")} 
                  className={`h-14 bg-white/5 ${errors.phoneNumber ? "border-destructive" : ""}`}
                />
                {errors.phoneNumber && <p className="text-xs text-destructive ml-1">{errors.phoneNumber.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground ml-1">Airtime Amount (₦)</label>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  {...register("amount")} 
                  className={`h-14 bg-white/5 text-lg ${errors.amount ? "border-destructive" : ""}`}
                />
                {errors.amount && <p className="text-xs text-destructive ml-1">{errors.amount.message}</p>}
              </div>

              <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-xl mt-6 flex justify-between items-center">
                <div>
                  <p className="text-sm text-orange-200">You will receive</p>
                  <p className="text-2xl font-bold text-orange-400">{formatCurrency(expectedCash)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-orange-200/70">Rate applied</p>
                  <p className="text-sm font-medium text-orange-300">{(selectedNetwork?.rate || 0) * 100}%</p>
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full h-14 text-lg bg-orange-500 hover:bg-orange-600 text-white" disabled={convertMut.isPending || !amount || amount < 100}>
                {convertMut.isPending ? <Loader2 className="animate-spin mr-2" size={20} /> : <RefreshCw className="mr-2" size={20} />}
                Convert to Cash
              </Button>
            </form>
          </div>
        )}
      </motion.div>
    </Layout>
  );
}