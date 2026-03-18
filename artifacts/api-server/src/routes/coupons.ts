import { Router, Request, Response } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "@workspace/db";
import { coupons, vendors } from "@workspace/db/schema";
import { authMiddleware, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    let result;
    if (req.userRoles?.includes("admin")) {
      result = await db.select().from(coupons);
    } else if (req.userRoles?.includes("vendor")) {
      const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, req.userId!));
      if (vendor) {
        result = await db.select().from(coupons).where(eq(coupons.vendorId, vendor.id));
      } else {
        result = await db.select().from(coupons).where(eq(coupons.isActive, true));
      }
    } else {
      result = await db.select().from(coupons).where(eq(coupons.isActive, true));
    }
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, req.userId!));
    const vendorId = vendor?.id || null;

    const [coupon] = await db
      .insert(coupons)
      .values({
        code: req.body.code.toUpperCase(),
        discountType: req.body.discount_type,
        discountValue: req.body.discount_value,
        minOrderAmount: req.body.min_order_amount || "0",
        maxUses: req.body.max_uses,
        vendorId,
        expiresAt: req.body.expires_at ? new Date(req.body.expires_at) : null,
      })
      .returning();

    res.status(201).json(coupon);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/validate", async (req: Request, res: Response) => {
  try {
    const { code, order_amount } = req.body;
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(and(eq(coupons.code, code.toUpperCase()), eq(coupons.isActive, true)));

    if (!coupon) return res.status(404).json({ error: "Invalid coupon code" });
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ error: "Coupon expired" });
    }
    if (coupon.maxUses && (coupon.usedCount || 0) >= coupon.maxUses) {
      return res.status(400).json({ error: "Coupon usage limit reached" });
    }
    if (Number(order_amount) < Number(coupon.minOrderAmount)) {
      return res.status(400).json({ error: `Minimum order amount is ₹${coupon.minOrderAmount}` });
    }

    const discount =
      coupon.discountType === "percentage"
        ? (Number(order_amount) * Number(coupon.discountValue)) / 100
        : Number(coupon.discountValue);

    res.json({ valid: true, discount: Math.min(discount, Number(order_amount)), coupon });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(coupons).where(eq(coupons.id, req.params.id));
    res.json({ message: "Coupon deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
