import { Router } from "express";
import { db, walletsTable, transactionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

// Airtime to Cash conversion rates (percentage of face value credited)
// E.g., MTN: 70% means ₦1000 airtime → ₦700 cash
const CONVERSION_RATES: Record<string, number> = {
  MTN: 0.72,
  Airtel: 0.70,
  Glo: 0.68,
  "9mobile": 0.65,
};

// POST /api/airtime-to-cash
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { phoneNumber, network, airtimeAmount } = req.body;

    if (!phoneNumber || !network || !airtimeAmount) {
      res.status(400).json({ error: "ValidationError", message: "Phone number, network, and airtime amount are required" });
      return;
    }
    if (typeof airtimeAmount !== "number" || airtimeAmount < 100) {
      res.status(400).json({ error: "ValidationError", message: "Minimum airtime conversion is ₦100" });
      return;
    }

    const conversionRate = CONVERSION_RATES[network];
    if (!conversionRate) {
      res.status(400).json({ error: "ValidationError", message: `Unsupported network: ${network}` });
      return;
    }

    const cashAmount = airtimeAmount * conversionRate;
    const fee = airtimeAmount - cashAmount;

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
    if (!wallet) {
      res.status(404).json({ error: "NotFound", message: "Wallet not found" });
      return;
    }

    const newBalance = Number(wallet.balance) + cashAmount;

    await db.update(walletsTable)
      .set({ balance: newBalance.toFixed(2) })
      .where(eq(walletsTable.userId, req.user!.userId));

    const [tx] = await db.insert(transactionsTable).values({
      type: "funding",
      amount: cashAmount.toFixed(2),
      status: "success",
      senderId: req.user!.userId,
      phoneNumber,
      network,
      note: `Airtime to Cash: ₦${airtimeAmount} ${network} airtime → ₦${cashAmount.toFixed(2)} cash (${((conversionRate) * 100).toFixed(0)}% rate, ₦${fee.toFixed(2)} fee)`,
    }).returning();

    res.json({
      transaction: {
        id: tx.id,
        type: tx.type,
        amount: Number(tx.amount),
        status: tx.status,
        note: tx.note,
        phoneNumber: tx.phoneNumber,
        network: tx.network,
        createdAt: tx.createdAt,
      },
      newBalance,
    });
  } catch (err) {
    console.error("Airtime to cash error:", err);
    res.status(500).json({ error: "ServerError", message: "Airtime conversion failed" });
  }
});

export default router;
