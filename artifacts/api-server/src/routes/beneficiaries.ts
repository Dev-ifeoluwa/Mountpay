import { Router } from "express";
import { db, beneficiariesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, AuthRequest } from "../lib/auth.js";

const router = Router();

// GET /api/beneficiaries
router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const beneficiaries = await db.select()
      .from(beneficiariesTable)
      .where(eq(beneficiariesTable.userId, req.user!.userId))
      .orderBy(beneficiariesTable.createdAt);

    res.json({
      beneficiaries: beneficiaries.map(b => ({
        id: b.id,
        name: b.name,
        email: b.email,
        createdAt: b.createdAt,
      })),
    });
  } catch (err) {
    console.error("Beneficiaries error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to get beneficiaries" });
  }
});

// POST /api/beneficiaries
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !email) {
      res.status(400).json({ error: "ValidationError", message: "Name and email are required" });
      return;
    }
    if (name.length < 2) {
      res.status(400).json({ error: "ValidationError", message: "Name must be at least 2 characters" });
      return;
    }

    const [beneficiary] = await db.insert(beneficiariesTable).values({
      userId: req.user!.userId,
      name,
      email: email.toLowerCase(),
    }).returning();

    res.status(201).json({
      beneficiary: {
        id: beneficiary.id,
        name: beneficiary.name,
        email: beneficiary.email,
        createdAt: beneficiary.createdAt,
      },
    });
  } catch (err) {
    console.error("Add beneficiary error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to add beneficiary" });
  }
});

// DELETE /api/beneficiaries/:id
router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const deleted = await db.delete(beneficiariesTable)
      .where(and(eq(beneficiariesTable.id, id), eq(beneficiariesTable.userId, req.user!.userId)))
      .returning();

    if (deleted.length === 0) {
      res.status(404).json({ error: "NotFound", message: "Beneficiary not found" });
      return;
    }

    res.json({ message: "Beneficiary deleted" });
  } catch (err) {
    console.error("Delete beneficiary error:", err);
    res.status(500).json({ error: "ServerError", message: "Failed to delete beneficiary" });
  }
});

export default router;
