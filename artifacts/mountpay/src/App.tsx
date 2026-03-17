import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Pages
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Transfer from "@/pages/transfer";
import Airtime from "@/pages/airtime";
import Transactions from "@/pages/transactions";
import Beneficiaries from "@/pages/beneficiaries";
import CurrencyConvert from "@/pages/currency-convert";
import AirtimeToCash from "@/pages/airtime-to-cash";
import Savings from "@/pages/savings";
import BillSplit from "@/pages/bill-split";
import Analytics from "@/pages/analytics";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/transfer" component={Transfer} />
      <Route path="/airtime" component={Airtime} />
      <Route path="/transactions" component={Transactions} />
      <Route path="/beneficiaries" component={Beneficiaries} />
      <Route path="/currency-convert" component={CurrencyConvert} />
      <Route path="/airtime-to-cash" component={AirtimeToCash} />
      <Route path="/savings" component={Savings} />
      <Route path="/bill-split" component={BillSplit} />
      <Route path="/analytics" component={Analytics} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
