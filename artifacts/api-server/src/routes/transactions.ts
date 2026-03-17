import { Router } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, or, desc } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

// GET /api/transactions
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;
    const { type, limit = 20, offset = 0 } = req.query;

    // Get all transactions where user is sender or receiver
    let allTxs = await db.select()
      .from(transactionsTable)
      .where(
        or(
          eq(transactionsTable.senderId, userId),
          eq(transactionsTable.receiverId, userId)
        )
      )
      .orderBy(desc(transactionsTable.createdAt));

    // Filter by type if provided
    if (type && typeof type === "string") {
      allTxs = allTxs.filter(tx => tx.type === type);
    }

    // For transfer_received, only show where user is receiver
    // For transfer_sent, only show where user is sender
    // For funding/airtime, only show where user is sender
    allTxs = allTxs.filter(tx => {
      if (tx.type === "transfer_received") return tx.receiverId === userId;
      if (tx.type === "transfer_sent") return tx.senderId === userId;
      return tx.senderId === userId;
    });

    const total = allTxs.length;
    const paginated = allTxs.slice(Number(offset), Number(offset) + Number(limit));

    res.json({
      transactions: paginated.map(tx => ({
        id: tx.id,
        type: tx.type,
        amount: Number(tx.amount),
        status: tx.status,
        note: tx.note,
        senderName: tx.senderName,
        receiverName: tx.receiverName,
        phoneNumber: tx.phoneNumber,
        network: tx.network,
        createdAt: tx.createdAt,
      })),
      total,
    });
  } catch (err) {
    console.error("Transactions error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to get transactions" });
  }
});

export default router;
