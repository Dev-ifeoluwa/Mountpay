import { Router } from "express";
import { db, walletsTable, transactionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

const VALID_NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"];

// POST /api/airtime
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { phoneNumber, amount, network, type, dataPlan } = req.body;

    if (!phoneNumber || !amount || !network || !type) {
      res.status(400).json({ error: "ValidationError", message: "Phone number, amount, network, and type are required" });
      return;
    }
    if (typeof amount !== "number" || amount < 50) {
      res.status(400).json({ error: "ValidationError", message: "Minimum amount is ₦50" });
      return;
    }
    if (!VALID_NETWORKS.includes(network)) {
      res.status(400).json({ error: "ValidationError", message: `Invalid network. Choose from: ${VALID_NETWORKS.join(", ")}` });
      return;
    }
    if (!["airtime", "data"].includes(type)) {
      res.status(400).json({ error: "ValidationError", message: "Type must be airtime or data" });
      return;
    }

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
    if (!wallet || Number(wallet.balance) < amount) {
      res.status(400).json({ error: "InsufficientFunds", message: "Insufficient balance" });
      return;
    }

    const newBalance = Number(wallet.balance) - amount;
    await db.update(walletsTable).set({ balance: newBalance.toFixed(2) }).where(eq(walletsTable.userId, req.user!.userId));

    const note = type === "data"
      ? `${dataPlan || "Data"} purchase for ${phoneNumber} on ${network}`
      : `₦${amount} airtime for ${phoneNumber} on ${network}`;

    const [tx] = await db.insert(transactionsTable).values({
      type: "airtime",
      amount: amount.toFixed(2),
      status: "success",
      senderId: req.user!.userId,
      phoneNumber,
      network,
      note,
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
    console.error("Airtime error:", err);
    res.status(500).json({ error: "ServerError", message: "Airtime purchase failed" });
  }
});

export default router;
