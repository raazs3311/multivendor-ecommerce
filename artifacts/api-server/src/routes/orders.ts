import { Router, Response } from "express";
import { eq, and, inArray, sql } from "drizzle-orm";
import { db } from "@workspace/db";
import { orders, orderItems, products } from "@workspace/db/schema";
import { authMiddleware, roleMiddleware, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);

router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { shipping_address, payment_method, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "No items in order" });
    }

    const productIds = items.map((i: any) => i.product_id);
    const productRows = await db.select().from(products).where(inArray(products.id, productIds));
    const productMap = new Map(productRows.map((p) => [p.id, p]));

    let total = 0;
    for (const item of items) {
      const product = productMap.get(item.product_id);
      if (!product) return res.status(400).json({ error: `Product ${item.product_id} not found` });
      if ((product.stock || 0) < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }
      total += Number(product.price) * item.quantity;
    }

    const shippingCost = total > 499 ? 0 : 49;
    total += shippingCost;

    const [order] = await db
      .insert(orders)
      .values({
        userId: req.userId!,
        total: String(total),
        shippingAddress: shipping_address,
        paymentMethod: payment_method,
        paymentStatus: "pending",
        status: "pending",
      })
      .returning();

    for (const item of items) {
      const product = productMap.get(item.product_id)!;
      await db.insert(orderItems).values({
        orderId: order.id,
        productId: item.product_id,
        vendorId: product.vendorId,
        quantity: item.quantity,
        price: product.price,
        variation: item.variation || null,
      });
      await db
        .update(products)
        .set({ stock: sql`${products.stock} - ${item.quantity}` })
        .where(eq(products.id, item.product_id));
    }

    res.status(201).json(order);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query.orders.findMany({
      where: eq(orders.userId, req.userId!),
      orderBy: (orders, { desc }) => [desc(orders.createdAt)],
      with: { items: { with: { product: true } } },
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/all", roleMiddleware("admin"), async (_req: AuthRequest, res: Response) => {
  try {
    const result = await db.query.orders.findMany({
      orderBy: (orders, { desc }) => [desc(orders.createdAt)],
      with: { items: true },
      limit: 100,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query.orders.findFirst({
      where: and(eq(orders.id, req.params.id), eq(orders.userId, req.userId!)),
      with: { items: { with: { product: true } } },
    });
    if (!result) return res.status(404).json({ error: "Order not found" });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id/status", roleMiddleware("admin", "vendor"), async (req: AuthRequest, res: Response) => {
  try {
    const { status, notes } = req.body;
    const [result] = await db
      .update(orders)
      .set({ status, notes, updatedAt: new Date() })
      .where(eq(orders.id, req.params.id))
      .returning();
    if (!result) return res.status(404).json({ error: "Order not found" });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
