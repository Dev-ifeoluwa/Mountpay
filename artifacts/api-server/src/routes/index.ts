import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import walletRouter from "./wallet.js";
import transfersRouter from "./transfers.js";
import transactionsRouter from "./transactions.js";
import airtimeRouter from "./airtime.js";
import beneficiariesRouter from "./beneficiaries.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/wallet", walletRouter);
router.use("/transfers", transfersRouter);
router.use("/transactions", transactionsRouter);
router.use("/airtime", airtimeRouter);
router.use("/beneficiaries", beneficiariesRouter);

export default router;
