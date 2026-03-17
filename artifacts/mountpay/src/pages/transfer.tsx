import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetWallet, useTransfer, useGetBeneficiaries } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Send, Loader2, Users, Wallet } from "lucide-react";
import { motion } from "framer-motion";

const transferSchema = z.object({
  recipientEmail: z.string().email("Valid email required"),
  amount: z.coerce.number().min(100, "Minimum transfer is ₦100"),
  note: z.string().optional(),
});

type TransferForm = z.infer<typeof transferSchema>;

export default function Transfer() {
  const { data: wallet } = useGetWallet();
  const { data: beneficiariesData } = useGetBeneficiaries();
  const transferMut = useTransfer();
  const { toast } = useToast();
  
  const { register, handleSubmit, setValue, formState: { errors }, reset } = useForm<TransferForm>({
    resolver: zodResolver(transferSchema),
  });

  const onSubmit = (data: TransferForm) => {
    transferMut.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Transfer Successful", description: `Sent ${formatCurrency(data.amount)} to ${data.recipientEmail}` });
        reset();
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Transfer Failed", description: err.message || "An error occurred" });
      }
    });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-display font-bold text-white">Send Money</h1>
          <p className="text-muted-foreground mt-1">Transfer funds instantly to any MountPay user.</p>
        </header>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Transfer Form */}
          <div className="md:col-span-3">
            <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/20 blur-[60px] rounded-full pointer-events-none"></div>
              
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                    <Wallet className="text-primary" size={24} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Available Balance</p>
                    <p className="text-xl font-bold text-white">{formatCurrency(wallet?.balance || 0)}</p>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 relative z-10">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground ml-1">Recipient Email</label>
                  <Input 
                    type="email" 
                    placeholder="recipient@example.com" 
                    {...register("recipientEmail")} 
                    className={`h-14 text-base ${errors.recipientEmail ? "border-destructive" : ""}`}
                  />
                  {errors.recipientEmail && <p className="text-xs text-destructive ml-1">{errors.recipientEmail.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground ml-1">Amount (₦)</label>
                  <Input 
                    type="number" 
                    placeholder="0.00" 
                    {...register("amount")} 
                    className={`h-16 text-2xl font-bold ${errors.amount ? "border-destructive" : ""}`}
                  />
                  {errors.amount && <p className="text-xs text-destructive ml-1">{errors.amount.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground ml-1">Note (Optional)</label>
                  <Input 
                    placeholder="What's this for?" 
                    {...register("note")} 
                    className="h-12"
                  />
                </div>

                <Button type="submit" size="lg" className="w-full h-14 text-lg mt-4" disabled={transferMut.isPending}>
                  {transferMut.isPending ? <Loader2 className="animate-spin mr-2" size={24} /> : <Send className="mr-2" size={20} />}
                  Send Funds
                </Button>
              </form>
            </div>
          </div>

          {/* Quick Select Beneficiaries */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-semibold text-lg text-white flex items-center gap-2">
              <Users size={18} className="text-primary" /> Quick Select
            </h3>
            
            <div className="glass-card rounded-2xl overflow-hidden divide-y divide-white/5 border border-white/5">
              {beneficiariesData?.beneficiaries.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground text-sm">
                  No saved beneficiaries yet.
                </div>
              ) : (
                beneficiariesData?.beneficiaries.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setValue('recipientEmail', b.email)}
                    className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors text-left"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-violet-500/20 text-indigo-400 flex items-center justify-center font-bold border border-indigo-500/20">
                      {b.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-white text-sm truncate">{b.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{b.email}</p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
