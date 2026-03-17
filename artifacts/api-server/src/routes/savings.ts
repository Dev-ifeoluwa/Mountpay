import { Router } from "express";
import { db, walletsTable, savingsGoalsTable, transactionsTable } from "@workspace/db";
import { eq, and, sum } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

function goalToResponse(goal: typeof savingsGoalsTable.$inferSelect) {
  const progress = Number(goal.targetAmount) > 0
    ? Math.min(100, (Number(goal.currentAmount) / Number(goal.targetAmount)) * 100)
    : 0;
  return {
    id: goal.id,
    name: goal.name,
    targetAmount: Number(goal.targetAmount),
    currentAmount: Number(goal.currentAmount),
    emoji: goal.emoji,
    deadline: goal.deadline ? goal.deadline.toISOString() : null,
    isCompleted: goal.isCompleted,
    progressPercent: Number(progress.toFixed(1)),
    createdAt: goal.createdAt.toISOString(),
  };
}

// GET /api/savings
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const goals = await db.select()
      .from(savingsGoalsTable)
      .where(eq(savingsGoalsTable.userId, req.user!.userId))
      .orderBy(savingsGoalsTable.createdAt);

    const totalSaved = goals.reduce((sum, g) => sum + Number(g.currentAmount), 0);

    res.json({
      goals: goals.map(goalToResponse),
      totalSaved,
    });
  } catch (err) {
    console.error("Get savings error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to get savings goals" });
  }
});

// POST /api/savings
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { name, targetAmount, initialDeposit, emoji, deadline } = req.body;

    if (!name || !targetAmount) {
      res.status(400).json({ error: "ValidationError", message: "Name and target amount are required" });
      return;
    }
    if (typeof targetAmount !== "number" || targetAmount < 100) {
      res.status(400).json({ error: "ValidationError", message: "Minimum savings target is ₦100" });
      return;
    }

    let initialAmt = 0;
    if (initialDeposit && typeof initialDeposit === "number" && initialDeposit > 0) {
      // Deduct from wallet
      const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
      if (!wallet || Number(wallet.balance) < initialDeposit) {
        res.status(400).json({ error: "InsufficientFunds", message: "Insufficient wallet balance for initial deposit" });
        return;
      }
      await db.update(walletsTable)
        .set({ balance: (Number(wallet.balance) - initialDeposit).toFixed(2) })
        .where(eq(walletsTable.userId, req.user!.userId));

      await db.insert(transactionsTable).values({
        type: "transfer_sent",
        amount: initialDeposit.toFixed(2),
        status: "success",
        senderId: req.user!.userId,
        note: `Initial deposit to savings goal: ${name}`,
      });
      initialAmt = initialDeposit;
    }

    const [goal] = await db.insert(savingsGoalsTable).values({
      userId: req.user!.userId,
      name,
      targetAmount: targetAmount.toFixed(2),
      currentAmount: initialAmt.toFixed(2),
      emoji: emoji || "🎯",
      deadline: deadline ? new Date(deadline) : null,
      isCompleted: false,
    }).returning();

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);

    res.status(201).json({
      goal: goalToResponse(goal),
      newWalletBalance: Number(wallet?.balance || 0),
    });
  } catch (err) {
    console.error("Create savings error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to create savings goal" });
  }
});

// POST /api/savings/:id/deposit
router.post("/:id/deposit", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (typeof amount !== "number" || amount < 1) {
      res.status(400).json({ error: "ValidationError", message: "Deposit amount must be at least ₦1" });
      return;
    }

    const [goal] = await db.select().from(savingsGoalsTable)
      .where(and(eq(savingsGoalsTable.id, id), eq(savingsGoalsTable.userId, req.user!.userId)))
      .limit(1);
    if (!goal) {
      res.status(404).json({ error: "NotFound", message: "Savings goal not found" });
      return;
    }

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
    if (!wallet || Number(wallet.balance) < amount) {
      res.status(400).json({ error: "InsufficientFunds", message: "Insufficient wallet balance" });
      return;
    }

    const newWalletBalance = Number(wallet.balance) - amount;
    const newCurrentAmount = Number(goal.currentAmount) + amount;
    const isCompleted = newCurrentAmount >= Number(goal.targetAmount);

    await db.update(walletsTable).set({ balance: newWalletBalance.toFixed(2) }).where(eq(walletsTable.userId, req.user!.userId));
    const [updated] = await db.update(savingsGoalsTable)
      .set({ currentAmount: newCurrentAmount.toFixed(2), isCompleted })
      .where(eq(savingsGoalsTable.id, id))
      .returning();

    await db.insert(transactionsTable).values({
      type: "transfer_sent",
      amount: amount.toFixed(2),
      status: "success",
      senderId: req.user!.userId,
      note: `Savings deposit: ${goal.name}`,
    });

    res.json({ goal: goalToResponse(updated), newWalletBalance });
  } catch (err) {
    console.error("Savings deposit error:", err);
    res.status(500).json({ error: "ServerError", message: "Deposit failed" });
  }
});

// POST /api/savings/:id/withdraw
router.post("/:id/withdraw", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;

    if (typeof amount !== "number" || amount < 1) {
      res.status(400).json({ error: "ValidationError", message: "Withdrawal amount must be at least ₦1" });
      return;
    }

    const [goal] = await db.select().from(savingsGoalsTable)
      .where(and(eq(savingsGoalsTable.id, id), eq(savingsGoalsTable.userId, req.user!.userId)))
      .limit(1);
    if (!goal) {
      res.status(404).json({ error: "NotFound", message: "Savings goal not found" });
      return;
    }
    if (Number(goal.currentAmount) < amount) {
      res.status(400).json({ error: "InsufficientFunds", message: "Insufficient savings balance" });
      return;
    }

    const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
    const newWalletBalance = Number(wallet?.balance || 0) + amount;
    const newCurrentAmount = Number(goal.currentAmount) - amount;

    await db.update(walletsTable).set({ balance: newWalletBalance.toFixed(2) }).where(eq(walletsTable.userId, req.user!.userId));
    const [updated] = await db.update(savingsGoalsTable)
      .set({ currentAmount: newCurrentAmount.toFixed(2), isCompleted: false })
      .where(eq(savingsGoalsTable.id, id))
      .returning();

    await db.insert(transactionsTable).values({
      type: "transfer_received",
      amount: amount.toFixed(2),
      status: "success",
      receiverId: req.user!.userId,
      note: `Savings withdrawal: ${goal.name}`,
    });

    res.json({ goal: goalToResponse(updated), newWalletBalance });
  } catch (err) {
    console.error("Savings withdraw error:", err);
    res.status(500).json({ error: "ServerError", message: "Withdrawal failed" });
  }
});

// DELETE /api/savings/:id
router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const [goal] = await db.select().from(savingsGoalsTable)
      .where(and(eq(savingsGoalsTable.id, id), eq(savingsGoalsTable.userId, req.user!.userId)))
      .limit(1);
    if (!goal) {
      res.status(404).json({ error: "NotFound", message: "Savings goal not found" });
      return;
    }

    // Refund remaining balance to wallet
    if (Number(goal.currentAmount) > 0) {
      const [wallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, req.user!.userId)).limit(1);
      const newBalance = Number(wallet?.balance || 0) + Number(goal.currentAmount);
      await db.update(walletsTable).set({ balance: newBalance.toFixed(2) }).where(eq(walletsTable.userId, req.user!.userId));
    }

    await db.delete(savingsGoalsTable).where(eq(savingsGoalsTable.id, id));

    res.json({ message: `Goal deleted. ₦${Number(goal.currentAmount).toFixed(2)} refunded to wallet.` });
  } catch (err) {
    console.error("Delete savings error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to delete savings goal" });
  }
});

export default router;
