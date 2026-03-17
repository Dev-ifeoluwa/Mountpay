import { Router } from "express";
import { db, billSplitsTable, splitParticipantsTable, walletsTable, transactionsTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

async function getSplitWithParticipants(splitId: string) {
  const [split] = await db.select().from(billSplitsTable).where(eq(billSplitsTable.id, splitId)).limit(1);
  if (!split) return null;

  const participants = await db.select().from(splitParticipantsTable)
    .where(eq(splitParticipantsTable.splitId, splitId))
    .orderBy(splitParticipantsTable.createdAt);

  return {
    id: split.id,
    title: split.title,
    totalAmount: Number(split.totalAmount),
    participants: participants.map(p => ({
      id: p.id,
      name: p.name,
      email: p.email,
      shareAmount: Number(p.shareAmount),
      status: p.status,
      paidAt: p.paidAt?.toISOString() || null,
    })),
    paidCount: participants.filter(p => p.status === "paid").length,
    pendingCount: participants.filter(p => p.status === "pending").length,
    createdAt: split.createdAt.toISOString(),
  };
}

// GET /api/splits
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const splits = await db.select().from(billSplitsTable)
      .where(eq(billSplitsTable.creatorId, req.user!.userId))
      .orderBy(billSplitsTable.createdAt);

    const detailed = await Promise.all(splits.map(s => getSplitWithParticipants(s.id)));
    res.json({ splits: detailed.filter(Boolean) });
  } catch (err) {
    console.error("Get splits error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to get bill splits" });
  }
});

// POST /api/splits
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { title, totalAmount, participants } = req.body;

    if (!title || !totalAmount || !participants || !Array.isArray(participants) || participants.length === 0) {
      res.status(400).json({ error: "ValidationError", message: "Title, total amount, and participants are required" });
      return;
    }
    if (participants.length < 2) {
      res.status(400).json({ error: "ValidationError", message: "At least 2 participants are required" });
      return;
    }

    // Validate share amounts add up
    const sharesTotal = participants.reduce((sum: number, p: { shareAmount: number }) => sum + Number(p.shareAmount), 0);
    if (Math.abs(sharesTotal - Number(totalAmount)) > 1) {
      res.status(400).json({ error: "ValidationError", message: "Participant shares must add up to total amount" });
      return;
    }

    const [split] = await db.insert(billSplitsTable).values({
      creatorId: req.user!.userId,
      title,
      totalAmount: Number(totalAmount).toFixed(2),
    }).returning();

    // Add participants
    for (const p of participants) {
      // Look up if participant is a MountPay user
      const [existingUser] = await db.select().from(usersTable).where(eq(usersTable.email, p.email.toLowerCase())).limit(1);
      await db.insert(splitParticipantsTable).values({
        splitId: split.id,
        userId: existingUser?.id || null,
        name: p.name,
        email: p.email.toLowerCase(),
        shareAmount: Number(p.shareAmount).toFixed(2),
        status: "pending",
      });
    }

    const detailed = await getSplitWithParticipants(split.id);
    res.status(201).json({ split: detailed });
  } catch (err) {
    console.error("Create split error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to create bill split" });
  }
});

// POST /api/splits/:id/pay
router.post("/:id/pay", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    // Find the participant entry for this user in this split
    const [participant] = await db.select()
      .from(splitParticipantsTable)
      .where(and(
        eq(splitParticipantsTable.splitId, id),
        eq(splitParticipantsTable.userId, userId)
      ))
      .limit(1);

    if (!participant) {
      res.status(404).json({ error: "NotFound", message: "You are not a participant in this bill split" });
      return;
    }
    if (participant.status === "paid") {
      res.status(400).json({ error: "AlreadyPaid", message: "You have already paid your share" });
      return;
    }

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, userId)).limit(1);
    if (!wallet || Number(wallet.balance) < Number(participant.shareAmount)) {
      res.status(400).json({ error: "InsufficientFunds", message: "Insufficient wallet balance" });
      return;
    }

    // Get split to find creator
    const [split] = await db.select().from(billSplitsTable).where(eq(billSplitsTable.id, id)).limit(1);
    if (!split) {
      res.status(404).json({ error: "NotFound", message: "Split not found" });
      return;
    }

    const shareAmount = Number(participant.shareAmount);
    const newBalance = Number(wallet.balance) - shareAmount;

    await db.update(walletsTable).set({ balance: newBalance.toFixed(2) }).where(eq(walletsTable.userId, userId));

    // Credit the split creator
    const [creatorWallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, split.creatorId)).limit(1);
    if (creatorWallet) {
      await db.update(walletsTable)
        .set({ balance: (Number(creatorWallet.balance) + shareAmount).toFixed(2) })
        .where(eq(walletsTable.userId, split.creatorId));
    }

    // Mark participant as paid
    await db.update(splitParticipantsTable)
      .set({ status: "paid", paidAt: new Date() })
      .where(eq(splitParticipantsTable.id, participant.id));

    // Record transaction
    await db.insert(transactionsTable).values({
      type: "transfer_sent",
      amount: shareAmount.toFixed(2),
      status: "success",
      senderId: userId,
      receiverId: split.creatorId,
      note: `Bill split payment: ${split.title}`,
    });

    const detailed = await getSplitWithParticipants(id);
    res.json({ split: detailed });
  } catch (err) {
    console.error("Pay split error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to pay split" });
  }
});

export default router;
