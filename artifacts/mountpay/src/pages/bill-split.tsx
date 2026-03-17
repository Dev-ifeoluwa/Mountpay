import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetBillSplits, useCreateBillSplit, usePayBillSplit, useGetMe } from "@/hooks/use-api";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, GitBranch, Plus, Trash2, CheckCircle2, User, UserPlus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SplitParticipantItemStatus } from "@workspace/api-client-react";
import { format } from "date-fns";

export default function BillSplit() {
  const { data: user } = useGetMe();
  const { data: splitsData, isLoading } = useGetBillSplits();
  const createMut = useCreateBillSplit();
  const payMut = usePayBillSplit();
  const { toast } = useToast();
  
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [isEqualSplit, setIsEqualSplit] = useState(true);
  
  // Initialize with current user and one empty slot
  const [participants, setParticipants] = useState([
    { name: "Me", email: user?.email || "", amount: 0 },
    { name: "", email: "", amount: 0 }
  ]);

  const handleAddParticipant = () => {
    setParticipants([...participants, { name: "", email: "", amount: 0 }]);
  };

  const handleRemoveParticipant = (index: number) => {
    setParticipants(participants.filter((_, i) => i !== index));
  };

  const updateParticipant = (index: number, field: string, value: string | number) => {
    const newP = [...participants];
    newP[index] = { ...newP[index], [field]: value };
    setParticipants(newP);
  };

  const handleCreate = () => {
    if (!title || !totalAmount) return toast({ variant: "destructive", title: "Fill required fields" });
    
    let parts = [...participants];
    const total = Number(totalAmount);
    
    // Auto calculate if equal split
    if (isEqualSplit) {
      const perPerson = total / parts.length;
      parts = parts.map(p => ({ ...p, amount: perPerson }));
    }

    const validParts = parts.filter(p => p.email && p.amount > 0);
    if (validParts.length < 2) return toast({ variant: "destructive", title: "Need at least 2 valid participants" });

    createMut.mutate({
      data: {
        title,
        totalAmount: total,
        participants: validParts.map(p => ({ email: p.email, amount: p.amount }))
      }
    }, {
      onSuccess: () => {
        toast({ title: "Split Created" });
        setShowCreate(false);
        setTitle("");
        setTotalAmount("");
        setParticipants([{ name: "Me", email: user?.email || "", amount: 0 }, { name: "", email: "", amount: 0 }]);
      },
      onError: (err: any) => toast({ variant: "destructive", title: "Failed", description: err.message })
    });
  };

  const handlePay = (splitId: string) => {
    payMut.mutate({ id: splitId }, {
      onSuccess: () => toast({ title: "Payment Successful" }),
      onError: (err: any) => toast({ variant: "destructive", title: "Failed", description: err.message })
    });
  };

  return (
    <Layout>
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="max-w-4xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white flex items-center gap-3">
              Bill Splitting <GitBranch className="text-rose-400" />
            </h1>
            <p className="text-muted-foreground mt-1">Split dinners, trips, and expenses effortlessly.</p>
          </div>
          <Button onClick={() => setShowCreate(!showCreate)} className="h-12 rounded-xl bg-rose-500 hover:bg-rose-600 text-white">
            <Plus className="mr-2" size={20}/> New Split
          </Button>
        </header>

        <AnimatePresence>
          {showCreate && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }} 
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="glass-panel p-6 md:p-8 rounded-3xl border border-rose-500/20 bg-rose-500/5 mb-8">
                <div className="flex justify-between items-center mb-6">
                   <h3 className="text-xl font-bold text-white">Create New Split</h3>
                   <div className="flex items-center gap-3 bg-card p-1 rounded-lg border border-white/10">
                     <button 
                       className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${isEqualSplit ? 'bg-white/10 text-white' : 'text-muted-foreground hover:text-white'}`}
                       onClick={() => setIsEqualSplit(true)}
                     >Equal</button>
                     <button 
                       className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${!isEqualSplit ? 'bg-white/10 text-white' : 'text-muted-foreground hover:text-white'}`}
                       onClick={() => setIsEqualSplit(false)}
                     >Custom</button>
                   </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">Title</label>
                    <Input placeholder="Dinner at Chicken Republic" value={title} onChange={(e) => setTitle(e.target.value)} className="h-12 bg-background/50" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-muted-foreground">Total Amount (₦)</label>
                    <Input type="number" placeholder="25000" value={totalAmount} onChange={(e) => setTotalAmount(e.target.value)} className="h-12 bg-background/50" />
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <label className="text-sm font-medium text-white flex items-center gap-2">Participants <User size={16}/></label>
                  {participants.map((p, i) => (
                    <div key={i} className="flex flex-col md:flex-row gap-3 items-start md:items-center p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold shrink-0">
                        {p.name ? p.name.charAt(0).toUpperCase() : i + 1}
                      </div>
                      <Input placeholder="Name (opt)" value={p.name} onChange={(e) => updateParticipant(i, 'name', e.target.value)} className="bg-transparent border-white/10 h-10 flex-1 min-w-[120px]" disabled={i===0} />
                      <Input placeholder="Email" type="email" value={p.email} onChange={(e) => updateParticipant(i, 'email', e.target.value)} className="bg-transparent border-white/10 h-10 flex-[2]" disabled={i===0} />
                      
                      {!isEqualSplit ? (
                         <Input type="number" placeholder="Amount" value={p.amount || ''} onChange={(e) => updateParticipant(i, 'amount', Number(e.target.value))} className="bg-transparent border-white/10 h-10 w-full md:w-32" />
                      ) : (
                         <div className="w-full md:w-32 h-10 flex items-center px-3 border border-white/5 rounded-md bg-white/5 text-muted-foreground text-sm">
                           {totalAmount && participants.length ? formatCurrency(Number(totalAmount) / participants.length) : "₦0.00"}
                         </div>
                      )}
                      
                      {i !== 0 && (
                        <Button variant="ghost" size="icon" onClick={() => handleRemoveParticipant(i)} className="text-muted-foreground hover:text-destructive shrink-0">
                          <Trash2 size={16} />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button variant="outline" onClick={handleAddParticipant} className="w-full border-dashed border-white/20 text-muted-foreground hover:text-white mt-2">
                    <UserPlus size={16} className="mr-2" /> Add Person
                  </Button>
                </div>

                <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-white/10">
                  <Button variant="ghost" onClick={() => setShowCreate(false)}>Cancel</Button>
                  <Button onClick={handleCreate} disabled={createMut.isPending} className="bg-rose-500 hover:bg-rose-600 text-white min-w-[120px]">
                    {createMut.isPending ? <Loader2 className="animate-spin" size={18}/> : "Create Split"}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
           <div className="space-y-4">
             {[1,2].map(i => <div key={i} className="h-40 bg-white/5 rounded-3xl animate-pulse"></div>)}
           </div>
        ) : splitsData?.splits.length === 0 ? (
           <div className="glass-card p-12 rounded-3xl text-center flex flex-col items-center">
             <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center mb-6">
               <GitBranch size={32} className="text-rose-400" />
             </div>
             <h3 className="text-xl font-semibold text-white mb-2">No Active Splits</h3>
             <p className="text-muted-foreground mb-6">Start sharing expenses with your friends and family.</p>
           </div>
        ) : (
          <div className="space-y-6">
            {splitsData?.splits.map(split => {
              const myParticipant = split.participants.find(p => p.email === user?.email);
              const isMyTurn = myParticipant?.status === 'pending';
              const paidCount = split.participants.filter(p => p.status === 'paid').length;
              const totalCount = split.participants.length;
              
              return (
                <div key={split.id} className="glass-card rounded-3xl overflow-hidden flex flex-col md:flex-row">
                  <div className="p-6 md:p-8 flex-1 flex flex-col justify-center border-b md:border-b-0 md:border-r border-white/5 relative">
                    <h3 className="text-xl font-bold text-white mb-1">{split.title}</h3>
                    <p className="text-sm text-muted-foreground mb-6">Created {format(new Date(split.createdAt), 'MMM d')}</p>
                    
                    <p className="text-3xl font-display font-bold text-white tracking-tight">{formatCurrency(split.totalAmount)}</p>
                    
                    <div className="mt-6 flex items-center gap-3">
                      <div className="flex -space-x-2">
                        {split.participants.slice(0,4).map((p, i) => (
                           <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 border-card ${p.status === 'paid' ? 'bg-success text-success-foreground' : 'bg-secondary text-white'}`}>
                             {p.name?.[0] || p.email[0].toUpperCase()}
                           </div>
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">{paidCount} of {totalCount} paid</span>
                    </div>

                    {split.status === 'completed' && (
                      <div className="absolute top-6 right-6 bg-success/20 text-success px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                        <CheckCircle2 size={14} /> Settled
                      </div>
                    )}
                  </div>
                  
                  <div className="p-6 md:p-8 flex-1 bg-white/5">
                    <h4 className="text-sm font-semibold text-white mb-4 uppercase tracking-wider">Breakdown</h4>
                    <div className="space-y-3">
                      {split.participants.map(p => (
                        <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-background/40">
                          <div className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${p.status === 'paid' ? 'bg-success' : 'bg-amber-500'}`}></div>
                            <div>
                              <p className="text-sm font-medium text-white">{p.email === user?.email ? 'You' : (p.name || p.email.split('@')[0])}</p>
                            </div>
                          </div>
                          <div className="text-right">
                             <p className="text-sm font-bold text-white">{formatCurrency(p.amount)}</p>
                             <p className={`text-[10px] uppercase font-bold tracking-wider ${p.status === 'paid' ? 'text-success' : 'text-amber-500'}`}>{p.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {isMyTurn && (
                      <div className="mt-6 pt-6 border-t border-white/10">
                        <Button 
                          onClick={() => handlePay(split.id)} 
                          className="w-full h-12 bg-rose-500 hover:bg-rose-600 text-white"
                          disabled={payMut.isPending}
                        >
                          {payMut.isPending ? <Loader2 className="animate-spin" size={20} /> : `Pay My Share (${formatCurrency(myParticipant.amount)})`}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </Layout>
  );
}