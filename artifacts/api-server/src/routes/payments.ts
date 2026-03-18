import { Router, Response } from "express";
import { eq, and } from "drizzle-orm";
import { createHmac } from "crypto";
import { db } from "@workspace/db";
import { orders, paymentLogs, paymentGatewayConfig } from "@workspace/db/schema";
import { authMiddleware, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);

router.post("/create", async (req: AuthRequest, res: Response) => {
  try {
    const { order_id, gateway, amount } = req.body;

    const [gwConfig] = await db
      .select()
      .from(paymentGatewayConfig)
      .where(and(eq(paymentGatewayConfig.gatewayName, gateway), eq(paymentGatewayConfig.isActive, true)));

    if (!gwConfig) {
      return res.status(400).json({ error: `Payment gateway '${gateway}' not configured or inactive` });
    }

    let gatewayOrderId = "";
    let responseData: any = {};

    if (gateway === "razorpay") {
      const auth = Buffer.from(`${gwConfig.apiKey}:${gwConfig.apiSecret}`).toString("base64");
      const baseUrl = "https://api.razorpay.com/v1";
      const response = await fetch(`${baseUrl}/orders`, {
        method: "POST",
        headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
        body: JSON.stringify({ amount: Math.round(amount * 100), currency: "INR", receipt: order_id }),
      });
      const data = await response.json() as any;
      if (!response.ok) return res.status(400).json({ error: data.error?.description || "Razorpay error" });
      gatewayOrderId = data.id;
      responseData = { razorpay_order_id: data.id, key_id: gwConfig.apiKey };
    } else if (gateway === "cashfree") {
      const cfUrl = gwConfig.testMode
        ? "https://sandbox.cashfree.com/pg/orders"
        : "https://api.cashfree.com/pg/orders";
      const response = await fetch(cfUrl, {
        method: "POST",
        headers: {
          "x-client-id": gwConfig.apiKey!,
          "x-client-secret": gwConfig.apiSecret!,
          "x-api-version": "2023-08-01",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ order_id, order_amount: amount, order_currency: "INR" }),
      });
      const data = await response.json() as any;
      if (!response.ok) return res.status(400).json({ error: data.message || "Cashfree error" });
      gatewayOrderId = data.cf_order_id;
      responseData = data;
    } else if (gateway === "cod") {
      gatewayOrderId = `COD-${order_id}`;
      responseData = { message: "Cash on delivery selected" };
    } else {
      return res.status(400).json({ error: "Unsupported gateway" });
    }

    const [log] = await db
      .insert(paymentLogs)
      .values({
        userId: req.userId!,
        orderId: order_id,
        gateway,
        amount: String(amount),
        status: "initiated",
        gatewayOrderId,
      })
      .returning();

    res.json({ success: true, gateway_order_id: gatewayOrderId, log_id: log.id, ...responseData });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/verify", async (req: AuthRequest, res: Response) => {
  try {
    const { gateway, order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, cf_order_id } = req.body;

    const [gwConfig] = await db
      .select()
      .from(paymentGatewayConfig)
      .where(and(eq(paymentGatewayConfig.gatewayName, gateway), eq(paymentGatewayConfig.isActive, true)));

    if (!gwConfig) return res.status(400).json({ error: "Gateway not configured" });

    let verified = false;
    let transactionId = "";

    if (gateway === "razorpay") {
      const expectedSig = createHmac("sha256", gwConfig.apiSecret!)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");
      verified = expectedSig === razorpay_signature;
      transactionId = razorpay_payment_id || "";
    } else if (gateway === "cashfree") {
      const cfUrl = gwConfig.testMode
        ? `https://sandbox.cashfree.com/pg/orders/${cf_order_id}`
        : `https://api.cashfree.com/pg/orders/${cf_order_id}`;
      const response = await fetch(cfUrl, {
        headers: {
          "x-client-id": gwConfig.apiKey!,
          "x-client-secret": gwConfig.apiSecret!,
          "x-api-version": "2023-08-01",
        },
      });
      const cfOrder = await response.json() as any;
      verified = cfOrder.order_status === "PAID";
      transactionId = cf_order_id || "";
    } else if (gateway === "cod") {
      verified = true;
      transactionId = `COD-${order_id}`;
    }

    if (verified) {
      await db
        .update(orders)
        .set({ paymentStatus: "paid", status: "confirmed", updatedAt: new Date() })
        .where(eq(orders.id, order_id));

      await db
        .update(paymentLogs)
        .set({ status: "success", transactionId })
        .where(and(eq(paymentLogs.orderId, order_id), eq(paymentLogs.userId, req.userId!)));
    } else {
      await db
        .update(paymentLogs)
        .set({ status: "failed" })
        .where(and(eq(paymentLogs.orderId, order_id), eq(paymentLogs.userId, req.userId!)));
    }

    res.json({ success: verified, verified });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/logs", async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query.paymentLogs.findMany({
      where: eq(paymentLogs.userId, req.userId!),
      orderBy: (pl, { desc }) => [desc(pl.createdAt)],
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
