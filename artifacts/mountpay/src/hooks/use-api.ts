import { useQueryClient } from "@tanstack/react-query";
import {
  useGetMe as useGeneratedGetMe,
  useLogin as useGeneratedLogin,
  useRegister as useGeneratedRegister,
  useLogout as useGeneratedLogout,
  useGetWallet as useGeneratedGetWallet,
  useFundWallet as useGeneratedFundWallet,
  useTransfer as useGeneratedTransfer,
  useGetTransactions as useGeneratedGetTransactions,
  useBuyAirtime as useGeneratedBuyAirtime,
  useGetBeneficiaries as useGeneratedGetBeneficiaries,
  useAddBeneficiary as useGeneratedAddBeneficiary,
  useDeleteBeneficiary as useGeneratedDeleteBeneficiary,
  useGetFxRates as useGeneratedGetFxRates,
  useGetSavingsGoals as useGeneratedGetSavingsGoals,
  useGetBillSplits as useGeneratedGetBillSplits,
  useGetSpendingAnalytics as useGeneratedGetSpendingAnalytics,
  useConvertCurrency as useGeneratedConvertCurrency,
  useAirtimeToCash as useGeneratedAirtimeToCash,
  useCreateSavingsGoal as useGeneratedCreateSavingsGoal,
  useDepositToSavings as useGeneratedDepositToSavings,
  useWithdrawFromSavings as useGeneratedWithdrawFromSavings,
  useDeleteSavingsGoal as useGeneratedDeleteSavingsGoal,
  useCreateBillSplit as useGeneratedCreateBillSplit,
  usePayBillSplit as useGeneratedPayBillSplit,
  type GetTransactionsParams,
} from "@workspace/api-client-react";

// Helper to inject token
const getAuthHeaders = () => {
  const token = localStorage.getItem("mountpay_token");
  return token ? { Authorization: `Bearer ${token}` } : undefined;
};

// --- AUTH HOOKS ---

export function useGetMe() {
  return useGeneratedGetMe({
    request: { headers: getAuthHeaders() },
    query: { retry: false, staleTime: 1000 * 60 * 5 }, // 5 mins
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useGeneratedLogin({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("mountpay_token", data.accessToken);
        queryClient.setQueryData(["/api/auth/me"], data.user);
      },
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useGeneratedRegister({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("mountpay_token", data.accessToken);
        queryClient.setQueryData(["/api/auth/me"], data.user);
      },
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useGeneratedLogout({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSettled: () => {
        localStorage.removeItem("mountpay_token");
        queryClient.clear();
      },
    },
  });
}

// --- WALLET HOOKS ---

export function useGetWallet() {
  return useGeneratedGetWallet({
    request: { headers: getAuthHeaders() },
  });
}

export function useFundWallet() {
  const queryClient = useQueryClient();
  return useGeneratedFundWallet({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      },
    },
  });
}

// --- TRANSFER HOOKS ---

export function useTransfer() {
  const queryClient = useQueryClient();
  return useGeneratedTransfer({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      },
    },
  });
}

// --- TRANSACTION HOOKS ---

export function useGetTransactions(params?: GetTransactionsParams) {
  return useGeneratedGetTransactions(params, {
    request: { headers: getAuthHeaders() },
  });
}

// --- AIRTIME HOOKS ---

export function useBuyAirtime() {
  const queryClient = useQueryClient();
  return useGeneratedBuyAirtime({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      },
    },
  });
}

// --- BENEFICIARY HOOKS ---

export function useGetBeneficiaries() {
  return useGeneratedGetBeneficiaries({
    request: { headers: getAuthHeaders() },
  });
}

export function useAddBeneficiary() {
  const queryClient = useQueryClient();
  return useGeneratedAddBeneficiary({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/beneficiaries"] });
      },
    },
  });
}

export function useDeleteBeneficiary() {
  const queryClient = useQueryClient();
  return useGeneratedDeleteBeneficiary({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/beneficiaries"] });
      },
    },
  });
}

// --- FX HOOKS ---

export function useGetFxRates() {
  return useGeneratedGetFxRates({
    request: { headers: getAuthHeaders() },
  });
}

export function useConvertCurrency() {
  const queryClient = useQueryClient();
  return useGeneratedConvertCurrency({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      },
    },
  });
}

// --- AIRTIME TO CASH HOOKS ---

export function useAirtimeToCash() {
  const queryClient = useQueryClient();
  return useGeneratedAirtimeToCash({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      },
    },
  });
}

// --- SAVINGS HOOKS ---

export function useGetSavingsGoals() {
  return useGeneratedGetSavingsGoals({
    request: { headers: getAuthHeaders() },
  });
}

export function useCreateSavingsGoal() {
  const queryClient = useQueryClient();
  return useGeneratedCreateSavingsGoal({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/savings"] });
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      },
    },
  });
}

export function useDepositToSavings() {
  const queryClient = useQueryClient();
  return useGeneratedDepositToSavings({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/savings"] });
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      },
    },
  });
}

export function useWithdrawFromSavings() {
  const queryClient = useQueryClient();
  return useGeneratedWithdrawFromSavings({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/savings"] });
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      },
    },
  });
}

export function useDeleteSavingsGoal() {
  const queryClient = useQueryClient();
  return useGeneratedDeleteSavingsGoal({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/savings"] });
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
      },
    },
  });
}

// --- BILL SPLIT HOOKS ---

export function useGetBillSplits() {
  return useGeneratedGetBillSplits({
    request: { headers: getAuthHeaders() },
  });
}

export function useCreateBillSplit() {
  const queryClient = useQueryClient();
  return useGeneratedCreateBillSplit({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/splits"] });
      },
    },
  });
}

export function usePayBillSplit() {
  const queryClient = useQueryClient();
  return useGeneratedPayBillSplit({
    request: { headers: getAuthHeaders() },
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/splits"] });
        queryClient.invalidateQueries({ queryKey: ["/api/wallet"] });
        queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      },
    },
  });
}

// --- ANALYTICS HOOKS ---

export function useGetSpendingAnalytics() {
  return useGeneratedGetSpendingAnalytics({
    request: { headers: getAuthHeaders() },
  });
}
