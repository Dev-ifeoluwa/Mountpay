import { Router } from "express";
import { db, walletsTable, transactionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

// GET /api/wallet
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
    if (!wallet) {
      res.status(404).json({ error: "NotFound", message: "Wallet not found" });
      return;
    }
    res.json({ id: wallet.id, balance: Number(wallet.balance), currency: "NGN" });
  } catch (err) {
    console.error("Get wallet error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to get wallet" });
  }
});

// POST /api/wallet/fund
router.post("/fund", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { amount, paymentMethod } = req.body;

    if (!amount || typeof amount !== "number" || amount < 100) {
      res.status(400).json({ error: "ValidationError", message: "Minimum funding amount is ₦100" });
      return;
    }
    if (!paymentMethod || !["card", "bank_transfer"].includes(paymentMethod)) {
      res.status(400).json({ error: "ValidationError", message: "Invalid payment method" });
      return;
    }

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
    if (!wallet) {
      res.status(404).json({ error: "NotFound", message: "Wallet not found" });
      return;
    }

    const newBalance = Number(wallet.balance) + amount;

    const [updated] = await db.update(walletsTable)
      .set({ balance: newBalance.toFixed(2) })
      .where(eq(walletsTable.userId, req.user!.userId))
      .returning();

    // Record transaction
    await db.insert(transactionsTable).values({
      type: "funding",
      amount: amount.toFixed(2),
      status: "success",
      senderId: req.user!.userId,
      note: `Wallet funded via ${paymentMethod === "card" ? "Card" : "Bank Transfer"}`,
    });

    res.json({ id: updated.id, balance: Number(updated.balance), currency: "NGN" });
  } catch (err) {
    console.error("Fund wallet error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to fund wallet" });
  }
});

export default router;
