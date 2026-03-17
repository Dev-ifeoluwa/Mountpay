import { Router } from "express";
import { db, walletsTable, transactionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

// Mock FX rates (NGN base) — updated periodically in production
const FX_RATES = [
  { currency: "USD", symbol: "$", rate: 0.00065, flag: "🇺🇸" },
  { currency: "GBP", symbol: "£", rate: 0.00052, flag: "🇬🇧" },
  { currency: "EUR", symbol: "€", rate: 0.00060, flag: "🇪🇺" },
  { currency: "GHS", symbol: "₵", rate: 0.0097, flag: "🇬🇭" },
  { currency: "KES", symbol: "KSh", rate: 0.085, flag: "🇰🇪" },
  { currency: "ZAR", symbol: "R", rate: 0.012, flag: "🇿🇦" },
];

const FX_FEE_PERCENT = 1.5; // 1.5% conversion fee

// GET /api/fx/rates
router.get("/rates", requireAuth, (_req, res) => {
  res.json({
    baseCurrency: "NGN",
    rates: FX_RATES,
    updatedAt: new Date().toISOString(),
  });
});

// POST /api/fx/convert
router.post("/convert", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { fromCurrency, toCurrency, amount } = req.body;

    if (!fromCurrency || !toCurrency || !amount) {
      res.status(400).json({ error: "ValidationError", message: "fromCurrency, toCurrency, and amount are required" });
      return;
    }
    if (typeof amount !== "number" || amount < 1) {
      res.status(400).json({ error: "ValidationError", message: "Minimum conversion amount is ₦1" });
      return;
    }

    // Only support NGN → foreign for now (MVP)
    if (fromCurrency !== "NGN") {
      res.status(400).json({ error: "ValidationError", message: "Only NGN as source currency is supported in this version" });
      return;
    }

    const rateObj = FX_RATES.find(r => r.currency === toCurrency);
    if (!rateObj) {
      res.status(400).json({ error: "ValidationError", message: `Unsupported target currency: ${toCurrency}` });
      return;
    }

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
    if (!wallet || Number(wallet.balance) < amount) {
      res.status(400).json({ error: "InsufficientFunds", message: "Insufficient wallet balance" });
      return;
    }

    const fee = amount * (FX_FEE_PERCENT / 100);
    const netAmount = amount - fee;
    const convertedAmount = netAmount * rateObj.rate;
    const newBalance = Number(wallet.balance) - amount;

    await db.update(walletsTable)
      .set({ balance: newBalance.toFixed(2) })
      .where(eq(walletsTable.userId, req.user!.userId));

    // Record transaction
    await db.insert(transactionsTable).values({
      type: "funding", // reuse type as FX conversion
      amount: amount.toFixed(2),
      status: "success",
      senderId: req.user!.userId,
      note: `Currency conversion: ₦${amount.toFixed(2)} → ${rateObj.symbol}${convertedAmount.toFixed(2)} (${toCurrency}) @ ${rateObj.rate} rate`,
    });

    res.json({
      fromCurrency: "NGN",
      toCurrency,
      fromAmount: amount,
      toAmount: Number(convertedAmount.toFixed(4)),
      rate: rateObj.rate,
      fee: Number(fee.toFixed(2)),
      newBalance,
    });
  } catch (err) {
    console.error("FX convert error:", err);
    res.status(500).json({ error: "ServerError", message: "Conversion failed" });
  }
});

export default router;
