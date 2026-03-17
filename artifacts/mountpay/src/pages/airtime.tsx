import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetWallet, useBuyAirtime } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Smartphone, Loader2, Wifi } from "lucide-react";
import { AirtimeRequestNetwork, AirtimeRequestType } from "@workspace/api-client-react";

const networks = [
  { id: AirtimeRequestNetwork.MTN, color: "bg-yellow-500", label: "MTN" },
  { id: AirtimeRequestNetwork.Airtel, color: "bg-red-500", label: "Airtel" },
  { id: AirtimeRequestNetwork.Glo, color: "bg-green-500", label: "Glo" },
  { id: AirtimeRequestNetwork['9mobile'], color: "bg-emerald-700", label: "9Mobile" },
];

const airtimeSchema = z.object({
  phoneNumber: z.string().min(10, "Valid phone number required"),
  amount: z.coerce.number().min(50, "Minimum amount is ₦50"),
  network: z.nativeEnum(AirtimeRequestNetwork),
  type: z.nativeEnum(AirtimeRequestType),
});

type AirtimeForm = z.infer<typeof airtimeSchema>;

export default function Airtime() {
  const { data: wallet } = useGetWallet();
  const buyAirtimeMut = useBuyAirtime();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<AirtimeRequestType>(AirtimeRequestType.airtime);
  
  const { register, handleSubmit, setValue, watch, formState: { errors }, reset } = useForm<AirtimeForm>({
    resolver: zodResolver(airtimeSchema),
    defaultValues: {
      type: AirtimeRequestType.airtime,
      network: AirtimeRequestNetwork.MTN
    }
  });

  const selectedNetwork = watch("network");

  const onSubmit = (data: AirtimeForm) => {
    buyAirtimeMut.mutate({ data: { ...data, type: activeTab } }, {
      onSuccess: () => {
        toast({ title: "Purchase Successful", description: `${activeTab === 'data' ? 'Data' : 'Airtime'} sent to ${data.phoneNumber}` });
        reset();
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Purchase Failed", description: err.message || "An error occurred" });
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-display font-bold text-white">Buy Airtime & Data</h1>
          <p className="text-muted-foreground mt-1">Top up your mobile instantly.</p>
        </header>

        <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-primary to-accent"></div>
          
          <div className="flex bg-white/5 p-1 rounded-xl mb-8 w-max border border-white/5">
            <button
              onClick={() => { setActiveTab(AirtimeRequestType.airtime); setValue('type', AirtimeRequestType.airtime); }}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'airtime' ? 'bg-card text-white shadow-sm' : 'text-muted-foreground hover:text-white'}`}
            >
              Airtime
            </button>
            <button
              onClick={() => { setActiveTab(AirtimeRequestType.data); setValue('type', AirtimeRequestType.data); }}
              className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'data' ? 'bg-card text-white shadow-sm' : 'text-muted-foreground hover:text-white'}`}
            >
              Data
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground ml-1">Select Network</label>
              <div className="grid grid-cols-4 gap-3">
                {networks.map((net) => (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() => setValue("network", net.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                      selectedNetwork === net.id 
                        ? 'border-primary bg-primary/10' 
                        : 'border-white/5 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-full ${net.color} mb-2 flex items-center justify-center`}>
                       {activeTab === 'airtime' ? <Smartphone size={14} className="text-white"/> : <Wifi size={14} className="text-white"/>}
                    </div>
                    <span className="text-xs font-semibold text-white">{net.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground ml-1">Phone Number</label>
                <Input 
                  type="tel" 
                  placeholder="08012345678" 
                  {...register("phoneNumber")} 
                  className={`h-14 ${errors.phoneNumber ? "border-destructive" : ""}`}
                />
                {errors.phoneNumber && <p className="text-xs text-destructive ml-1">{errors.phoneNumber.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground ml-1">Amount (₦)</label>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  {...register("amount")} 
                  className={`h-14 ${errors.amount ? "border-destructive" : ""}`}
                />
                {errors.amount && <p className="text-xs text-destructive ml-1">{errors.amount.message}</p>}
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between border-t border-white/5">
              <div>
                <p className="text-sm text-muted-foreground">Wallet Balance</p>
                <p className="font-semibold text-white">{formatCurrency(wallet?.balance || 0)}</p>
              </div>
              <Button type="submit" size="lg" className="w-48 h-14" disabled={buyAirtimeMut.isPending}>
                {buyAirtimeMut.isPending ? <Loader2 className="animate-spin mr-2" size={20} /> : null}
                Pay Securely
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
