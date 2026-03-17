import { Router } from "express";
import { db, usersTable, walletsTable, transactionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

// POST /api/transfers
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { recipientEmail, amount, note } = req.body;

    if (!recipientEmail || !amount) {
      res.status(400).json({ error: "ValidationError", message: "Recipient email and amount are required" });
      return;
    }
    if (typeof amount !== "number" || amount < 1) {
      res.status(400).json({ error: "ValidationError", message: "Minimum transfer amount is ₦1" });
      return;
    }

    // Get sender
    const [sender] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId)).limit(1);
    if (!sender) {
      res.status(401).json({ error: "AuthError", message: "Sender not found" });
      return;
    }

    // Check sender isn't transferring to themselves
    if (sender.email.toLowerCase() === recipientEmail.toLowerCase()) {
      res.status(400).json({ error: "ValidationError", message: "Cannot transfer to yourself" });
      return;
    }

    // Get recipient
    const [recipient] = await db.select().from(usersTable).where(eq(usersTable.email, recipientEmail.toLowerCase())).limit(1);
    if (!recipient) {
      res.status(404).json({ error: "NotFound", message: "Recipient not found" });
      return;
    }

    // Get sender wallet
    const [senderWallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, sender.id)).limit(1);
    if (!senderWallet || Number(senderWallet.balance) < amount) {
      res.status(400).json({ error: "InsufficientFunds", message: "Insufficient balance" });
      return;
    }

    // Get or create recipient wallet
    let [recipientWallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, recipient.id)).limit(1);
    if (!recipientWallet) {
      [recipientWallet] = await db.insert(walletsTable).values({ userId: recipient.id, balance: "0" }).returning();
    }

    // Update balances
    const newSenderBalance = Number(senderWallet.balance) - amount;
    const newRecipientBalance = Number(recipientWallet.balance) + amount;

    await db.update(walletsTable).set({ balance: newSenderBalance.toFixed(2) }).where(eq(walletsTable.userId, sender.id));
    await db.update(walletsTable).set({ balance: newRecipientBalance.toFixed(2) }).where(eq(walletsTable.userId, recipient.id));

    // Record transactions
    const [txSent] = await db.insert(transactionsTable).values({
      type: "transfer_sent",
      amount: amount.toFixed(2),
      status: "success",
      senderId: sender.id,
      receiverId: recipient.id,
      senderName: sender.name,
      receiverName: recipient.name,
      note: note || null,
    }).returning();

    await db.insert(transactionsTable).values({
      type: "transfer_received",
      amount: amount.toFixed(2),
      status: "success",
      senderId: sender.id,
      receiverId: recipient.id,
      senderName: sender.name,
      receiverName: recipient.name,
      note: note || null,
    });

    res.json({
      transaction: {
        id: txSent.id,
        type: txSent.type,
        amount: Number(txSent.amount),
        status: txSent.status,
        note: txSent.note,
        senderName: txSent.senderName,
        receiverName: txSent.receiverName,
        createdAt: txSent.createdAt,
      },
      newBalance: newSenderBalance,
    });
  } catch (err) {
    console.error("Transfer error:", err);
    res.status(500).json({ error: "ServerError", message: "Transfer failed" });
  }
});

export default router;
