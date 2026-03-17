import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetWallet, useGetSavingsGoals, useCreateSavingsGoal, useDepositToSavings, useWithdrawFromSavings, useDeleteSavingsGoal } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, PiggyBank, Plus, Target, Trash2, Calendar, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

const createGoalSchema = z.object({
  name: z.string().min(2, "Name required"),
  targetAmount: z.coerce.number().min(1000, "Min target ₦1,000"),
  initialDeposit: z.coerce.number().optional().default(0),
  emoji: z.string().optional().default("🎯"),
  deadline: z.string().optional(),
});

type CreateGoalForm = z.infer<typeof createGoalSchema>;

export default function Savings() {
  const { data: wallet } = useGetWallet();
  const { data: savingsData, isLoading } = useGetSavingsGoals();
  const createMut = useCreateSavingsGoal();
  const depositMut = useDepositToSavings();
  const withdrawMut = useWithdrawFromSavings();
  const deleteMut = useDeleteSavingsGoal();
  
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [activeGoalAction, setActiveGoalAction] = useState<{id: string, type: 'deposit'|'withdraw'} | null>(null);
  const [actionAmount, setActionAmount] = useState("");

  const { register, handleSubmit, formState: { errors }, reset } = useForm<CreateGoalForm>({
    resolver: zodResolver(createGoalSchema),
  });

  const onCreate = (data: CreateGoalForm) => {
    createMut.mutate({ data: {
      name: data.name,
      targetAmount: data.targetAmount,
      initialDeposit: data.initialDeposit || 0,
      emoji: data.emoji,
      deadline: data.deadline ? new Date(data.deadline).toISOString() : undefined
    } }, {
      onSuccess: () => {
        toast({ title: "Goal Created", description: "Your savings goal is ready!" });
        setShowCreate(false);
        reset();
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Failed", description: err.message });
      }
    });
  };

  const handleAction = (id: string, type: 'deposit'|'withdraw') => {
    const amount = Number(actionAmount);
    if (!amount || amount <= 0) return toast({ variant: "destructive", title: "Invalid amount" });

    const mut = type === 'deposit' ? depositMut : withdrawMut;
    mut.mutate({ id, data: { amount } }, {
      onSuccess: () => {
        toast({ title: "Success", description: `Successfully ${type === 'deposit' ? 'deposited to' : 'withdrawn from'} goal.` });
        setActiveGoalAction(null);
        setActionAmount("");
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Failed", description: err.message });
      }
    });
  };

  const handleDelete = (id: string) => {
    if(confirm("Are you sure you want to delete this goal? Any saved amount will be returned to your wallet.")) {
      deleteMut.mutate({ id }, {
        onSuccess: () => toast({ title: "Goal Deleted" })
      });
    }
  };

  return (
    <Layout>
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
              Savings Goals <PiggyBank className="text-blue-400" />
            </h1>
            <p className="text-muted-foreground mt-1">Save with purpose and track your progress.</p>
          </div>
          <div className="flex gap-4 items-center">
            <div className="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20 min-w-[200px]">
               <p className="text-sm text-blue-200/70 mb-1">Total Saved</p>
               <p className="font-semibold text-2xl text-blue-400">{formatCurrency(savingsData?.totalSaved || 0)}</p>
            </div>
            <Button onClick={() => setShowCreate(!showCreate)} className="h-14 rounded-xl bg-blue-500 hover:bg-blue-600 text-white">
              <Plus className="mr-2" size={20}/> New Goal
            </Button>
          </div>
        </header>

        <AnimatePresence>
          {showCreate && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }} 
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-panel p-6 rounded-3xl border border-blue-500/20 bg-blue-500/5 mb-8">
                <h3 className="text-lg font-semibold text-white mb-4">Create New Goal</h3>
                <form onSubmit={handleSubmit(onCreate)} className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground">Goal Name</label>
                    <Input placeholder="e.g. Dream Vacation" {...register("name")} className="bg-background/50" />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground">Target Amount (₦)</label>
                    <Input type="number" placeholder="500000" {...register("targetAmount")} className="bg-background/50" />
                    {errors.targetAmount && <p className="text-xs text-destructive">{errors.targetAmount.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground">Initial Deposit (Optional)</label>
                    <Input type="number" placeholder="0" {...register("initialDeposit")} className="bg-background/50" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground">Emoji</label>
                      <Input placeholder="🎯" {...register("emoji")} className="bg-background/50 text-center text-xl" maxLength={2} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-muted-foreground">Deadline</label>
                      <Input type="date" {...register("deadline")} className="bg-background/50 block w-full" />
                    </div>
                  </div>
                  <div className="md:col-span-2 flex justify-end gap-3 mt-2">
                    <Button type="button" variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                    <Button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white" disabled={createMut.isPending}>
                      {createMut.isPending ? <Loader2 className="animate-spin mr-2" size={16}/> : null} Create Goal
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-64 bg-white/5 rounded-3xl animate-pulse"></div>)}
          </div>
        ) : savingsData?.goals.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center flex flex-col items-center">
             <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
               <Target size={40} className="text-blue-400" />
             </div>
             <h3 className="text-xl font-semibold text-white mb-2">No Savings Goals Yet</h3>
             <p className="text-muted-foreground mb-6 max-w-md">Start saving for your dream car, vacation, or emergency fund today.</p>
             <Button onClick={() => setShowCreate(true)} className="bg-blue-500 hover:bg-blue-600 text-white">Create Your First Goal</Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {savingsData?.goals.map(goal => (
              <div key={goal.id} className="glass-card rounded-3xl overflow-hidden flex flex-col">
                <div className="p-6 pb-4">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{goal.emoji}</span>
                      <div>
                        <h3 className="font-semibold text-white leading-tight">{goal.name}</h3>
                        {goal.deadline && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                            <Calendar size={12} /> {format(new Date(goal.deadline), 'MMM d, yyyy')}
                          </div>
                        )}
                      </div>
                    </div>
                    {goal.isCompleted && (
                      <span className="bg-success/20 text-success text-xs px-2 py-1 rounded-full font-medium">
                        Achieved! 🎉
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between items-end">
                      <p className="text-2xl font-bold text-white tracking-tight">{formatCurrency(goal.currentAmount)}</p>
                      <p className="text-xs text-muted-foreground mb-1">of {formatCurrency(goal.targetAmount)}</p>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${goal.isCompleted ? 'bg-success' : 'bg-blue-500'} transition-all duration-500`}
                        style={{ width: `${Math.min(goal.progressPercent, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                <div className="mt-auto border-t border-white/5 bg-white/5 p-4 flex flex-col gap-3">
                  {activeGoalAction?.id === goal.id ? (
                    <div className="flex gap-2">
                      <Input 
                        type="number" 
                        placeholder="Amount" 
                        value={actionAmount} 
                        onChange={(e) => setActionAmount(e.target.value)}
                        className="h-10 text-sm bg-background/50"
                        autoFocus
                      />
                      <Button 
                        size="sm" 
                        className={activeGoalAction.type === 'deposit' ? "bg-success hover:bg-success/90 text-white" : "bg-destructive hover:bg-destructive/90 text-white"}
                        onClick={() => handleAction(goal.id, activeGoalAction.type)}
                        disabled={depositMut.isPending || withdrawMut.isPending}
                      >
                        {activeGoalAction.type === 'deposit' ? 'Add' : 'Take'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => { setActiveGoalAction(null); setActionAmount(""); }}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button 
                        variant="secondary" 
                        className="flex-1 bg-white/5 hover:bg-white/10 text-white"
                        onClick={() => setActiveGoalAction({id: goal.id, type: 'deposit'})}
                      >
                        <TrendingUp size={16} className="mr-2 text-success"/> Deposit
                      </Button>
                      <Button 
                        variant="secondary" 
                        className="flex-1 bg-white/5 hover:bg-white/10 text-white"
                        onClick={() => setActiveGoalAction({id: goal.id, type: 'withdraw'})}
                      >
                        Withdraw
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(goal.id)}
                        title="Delete Goal"
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </Layout>
  );
}