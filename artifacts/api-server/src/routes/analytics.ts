import { Router } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, or } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";
import { format, subMonths, startOfMonth } from "date-fns";

const router = Router();

// GET /api/analytics/spending
router.get("/spending", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.userId;

    const allTxs = await db.select().from(transactionsTable)
      .where(or(
        eq(transactionsTable.senderId, userId),
        eq(transactionsTable.receiverId, userId)
      ));

    // Categorize spending
    let totalSpent = 0;
    let totalReceived = 0;
    const categoryMap: Record<string, { amount: number; count: number }> = {};

    for (const tx of allTxs) {
      const amount = Number(tx.amount);
      const isIncoming = (tx.type === "funding" && tx.senderId === userId) ||
                         (tx.type === "transfer_received" && tx.receiverId === userId);
      const isOutgoing = (tx.type === "transfer_sent" && tx.senderId === userId) ||
                         (tx.type === "airtime" && tx.senderId === userId);

      if (isIncoming) {
        totalReceived += amount;
        const cat = tx.type === "funding" ? "Wallet Funding" : "Money Received";
        if (!categoryMap[cat]) categoryMap[cat] = { amount: 0, count: 0 };
        categoryMap[cat].amount += amount;
        categoryMap[cat].count++;
      } else if (isOutgoing) {
        totalSpent += amount;
        const cat = tx.type === "airtime" ? "Airtime & Data" : "Transfers";
        if (!categoryMap[cat]) categoryMap[cat] = { amount: 0, count: 0 };
        categoryMap[cat].amount += amount;
        categoryMap[cat].count++;
      }
    }

    // Category colors
    const COLORS: Record<string, string> = {
      "Transfers": "#6366f1",
      "Airtime & Data": "#8b5cf6",
      "Wallet Funding": "#22c55e",
      "Money Received": "#10b981",
      "Bill Splits": "#f59e0b",
      "Savings": "#3b82f6",
    };

    const categories = Object.entries(categoryMap)
      .map(([category, data]) => ({
        category,
        amount: Number(data.amount.toFixed(2)),
        count: data.count,
        percentage: totalSpent + totalReceived > 0
          ? Number(((data.amount / (totalSpent + totalReceived)) * 100).toFixed(1))
          : 0,
        color: COLORS[category] || "#6366f1",
      }))
      .sort((a, b) => b.amount - a.amount);

    // Monthly trend — last 6 months
    const monthlyTrend = [];
    for (let i = 5; i >= 0; i--) {
      const monthStart = startOfMonth(subMonths(new Date(), i));
      const monthEnd = startOfMonth(subMonths(new Date(), i - 1));
      const monthLabel = format(monthStart, "MMM");

      let spent = 0;
      let received = 0;

      for (const tx of allTxs) {
        const txDate = new Date(tx.createdAt);
        if (txDate >= monthStart && txDate < monthEnd) {
          const amt = Number(tx.amount);
          const isIn = (tx.type === "funding" && tx.senderId === userId) ||
                       (tx.type === "transfer_received" && tx.receiverId === userId);
          const isOut = (tx.type === "transfer_sent" && tx.senderId === userId) ||
                        (tx.type === "airtime" && tx.senderId === userId);
          if (isIn) received += amt;
          if (isOut) spent += amt;
        }
      }

      monthlyTrend.push({ month: monthLabel, spent: Number(spent.toFixed(2)), received: Number(received.toFixed(2)) });
    }

    const topExpenseCategory = categories
      .filter(c => c.category !== "Wallet Funding" && c.category !== "Money Received")[0]?.category || "None";

    const savingsRate = totalReceived > 0
      ? Number((((totalReceived - totalSpent) / totalReceived) * 100).toFixed(1))
      : 0;

    res.json({
      totalSpent: Number(totalSpent.toFixed(2)),
      totalReceived: Number(totalReceived.toFixed(2)),
      categories,
      monthlyTrend,
      topExpenseCategory,
      savingsRate: Math.max(0, savingsRate),
    });
  } catch (err) {
    console.error("Analytics error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to get analytics" });
  }
});

export default router;
