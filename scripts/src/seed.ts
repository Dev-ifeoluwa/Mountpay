/**
 * Seed script for MountPay
 * Run: pnpm --filter @workspace/scripts run seed
 *
 * Creates 2 test users with wallets and sample transactions.
 * Users:
 *   alice@mountpay.test / password123
 *   bob@mountpay.test   / password123
 */
import { db, usersTable, walletsTable, transactionsTable, beneficiariesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

const TEST_PASSWORD = "password123";

async function seed() {
  console.log("🌱 Seeding MountPay database...");

  const hashed = await bcrypt.hash(TEST_PASSWORD, 10);

  // Upsert Alice
  const existing = await db.select().from(usersTable).where(eq(usersTable.email, "alice@mountpay.test")).limit(1);
  let alice, bob;

  if (existing.length > 0) {
    alice = existing[0];
    console.log("Alice already exists, skipping...");
  } else {
    [alice] = await db.insert(usersTable).values({ name: "Alice Johnson", email: "alice@mountpay.test", password: hashed }).returning();
    await db.insert(walletsTable).values({ userId: alice.id, balance: "50000.00" });
    console.log("✅ Created Alice");
  }

  const bobExisting = await db.select().from(usersTable).where(eq(usersTable.email, "bob@mountpay.test")).limit(1);
  if (bobExisting.length > 0) {
    bob = bobExisting[0];
    console.log("Bob already exists, skipping...");
  } else {
    [bob] = await db.insert(usersTable).values({ name: "Bob Smith", email: "bob@mountpay.test", password: hashed }).returning();
    await db.insert(walletsTable).values({ userId: bob.id, balance: "25000.00" });
    console.log("✅ Created Bob");
  }

  // Sample transactions for Alice
  const [aliceWallet] = await db.select().from(walletsTable).where(eq(walletsTable.userId, alice.id)).limit(1);
  if (aliceWallet) {
    const txCount = await db.select().from(transactionsTable).where(eq(transactionsTable.senderId, alice.id));
    if (txCount.length === 0) {
      await db.insert(transactionsTable).values([
        { type: "funding", amount: "50000.00", status: "success", senderId: alice.id, note: "Wallet funded via Card" },
        { type: "transfer_sent", amount: "5000.00", status: "success", senderId: alice.id, receiverId: bob.id, senderName: "Alice Johnson", receiverName: "Bob Smith", note: "Lunch split" },
        { type: "airtime", amount: "500.00", status: "success", senderId: alice.id, phoneNumber: "08012345678", network: "MTN", note: "₦500 airtime for 08012345678 on MTN" },
      ]);
      console.log("✅ Created sample transactions for Alice");

      // Add Bob as Alice's beneficiary
      await db.insert(beneficiariesTable).values({ userId: alice.id, name: "Bob Smith", email: "bob@mountpay.test" });
      console.log("✅ Added Bob as Alice's beneficiary");
    }
  }

  console.log("\n🎉 Seed complete!");
  console.log("Test accounts:");
  console.log("  alice@mountpay.test / password123  (balance: ₦50,000)");
  console.log("  bob@mountpay.test   / password123  (balance: ₦25,000)");
  process.exit(0);
}

seed().catch(err => {
  console.error("Seed failed:", err);
  process.exit(1);
});
