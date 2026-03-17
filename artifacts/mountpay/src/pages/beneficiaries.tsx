import { useState } from "react";
import { Layout } from "@/components/layout";
import { useGetBeneficiaries, useAddBeneficiary, useDeleteBeneficiary } from "@/hooks/use-api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus, Trash2, Send, Loader2 } from "lucide-react";
import { Link } from "wouter";

const addSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Valid email required"),
});

type AddForm = z.infer<typeof addSchema>;

export default function Beneficiaries() {
  const { data, isLoading } = useGetBeneficiaries();
  const addMut = useAddBeneficiary();
  const deleteMut = useDeleteBeneficiary();
  const { toast } = useToast();
  
  const [showAdd, setShowAdd] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<AddForm>({
    resolver: zodResolver(addSchema),
  });

  const onAdd = (form: AddForm) => {
    addMut.mutate({ data: form }, {
      onSuccess: () => {
        toast({ title: "Beneficiary Added", description: `${form.name} saved successfully.` });
        reset();
        setShowAdd(false);
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      }
    });
  };

  const onDelete = (id: string, name: string) => {
    if(confirm(`Remove ${name} from beneficiaries?`)) {
      deleteMut.mutate({ id }, {
        onSuccess: () => toast({ title: "Removed", description: "Beneficiary deleted." })
      });
    }
  };

  return (
    <Layout>
      <div className="space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-white">Beneficiaries</h1>
            <p className="text-muted-foreground mt-1">Manage your saved contacts for quick transfers.</p>
          </div>
          <Button onClick={() => setShowAdd(!showAdd)} className="gap-2">
            <Plus size={18} /> Add New
          </Button>
        </header>

        {showAdd && (
          <div className="glass-card p-6 rounded-2xl animate-in slide-in-from-top-4 fade-in duration-300">
            <form onSubmit={handleSubmit(onAdd)} className="grid sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-4 space-y-1">
                <label className="text-sm text-foreground">Name</label>
                <Input placeholder="John Doe" {...register("name")} className={errors.name ? "border-destructive" : ""} />
              </div>
              <div className="sm:col-span-5 space-y-1">
                <label className="text-sm text-foreground">Email</label>
                <Input type="email" placeholder="john@example.com" {...register("email")} className={errors.email ? "border-destructive" : ""} />
              </div>
              <div className="sm:col-span-3 flex gap-2">
                <Button type="button" variant="outline" onClick={() => setShowAdd(false)} className="w-full">Cancel</Button>
                <Button type="submit" disabled={addMut.isPending} className="w-full">
                  {addMut.isPending ? <Loader2 className="animate-spin" size={18} /> : "Save"}
                </Button>
              </div>
            </form>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass-panel p-6 rounded-3xl h-32 animate-pulse"></div>
            ))
          ) : data?.beneficiaries.length === 0 ? (
            <div className="col-span-full py-20 flex flex-col items-center justify-center text-muted-foreground border border-dashed border-white/10 rounded-3xl">
              <Users size={48} className="mb-4 opacity-50" />
              <p className="text-lg">No beneficiaries saved.</p>
              <Button variant="link" onClick={() => setShowAdd(true)} className="mt-2 text-primary">Add your first one</Button>
            </div>
          ) : (
            data?.beneficiaries.map((b) => (
              <div key={b.id} className="glass-panel p-6 rounded-3xl group relative overflow-hidden transition-all hover:border-primary/50">
                <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => onDelete(b.id, b.name)} className="text-muted-foreground hover:text-destructive transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
                
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 flex items-center justify-center text-xl font-bold text-white shadow-inner">
                    {b.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg leading-tight">{b.name}</h3>
                    <p className="text-sm text-muted-foreground">{b.email}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-white/5">
                  <Link href={`/transfer?to=${b.email}`}>
                    <Button variant="ghost" className="w-full justify-between group/btn text-muted-foreground hover:text-white">
                      Send Money <Send size={16} className="transform group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
