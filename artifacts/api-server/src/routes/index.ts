import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import productsRouter from "./products.js";
import categoriesRouter from "./categories.js";
import vendorsRouter from "./vendors.js";
import ordersRouter from "./orders.js";
import paymentsRouter from "./payments.js";
import couponsRouter from "./coupons.js";
import notificationsRouter from "./notifications.js";
import supportRouter from "./support.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/products", productsRouter);
router.use("/categories", categoriesRouter);
router.use("/vendors", vendorsRouter);
router.use("/orders", ordersRouter);
router.use("/payments", paymentsRouter);
router.use("/coupons", couponsRouter);
router.use("/notifications", notificationsRouter);
router.use("/support", supportRouter);

export default router;
