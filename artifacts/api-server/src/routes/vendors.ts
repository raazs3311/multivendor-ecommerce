import { Router, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { vendors, userRoles } from "@workspace/db/schema";
import { authMiddleware, roleMiddleware, signToken, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await db.select().from(vendors).where(eq(vendors.isApproved, true));
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.storeSlug, req.params.slug));
    if (!vendor) return res.status(404).json({ error: "Vendor not found" });
    res.json(vendor);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/register", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await db.select().from(vendors).where(eq(vendors.userId, req.userId!));
    if (existing.length > 0) {
      return res.status(409).json({ error: "Already registered as vendor" });
    }

    const [vendor] = await db
      .insert(vendors)
      .values({
        userId: req.userId!,
        storeName: req.body.store_name,
        storeSlug: req.body.store_slug,
        storeDescription: req.body.store_description,
        storeLogo: req.body.store_logo,
        storeBanner: req.body.store_banner,
      })
      .returning();

    await db.insert(userRoles).values({ userId: req.userId!, role: "vendor" });

    res.status(201).json(vendor);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authMiddleware, roleMiddleware("vendor", "admin"), async (req: AuthRequest, res: Response) => {
  try {
    const [vendor] = await db
      .update(vendors)
      .set({
        storeName: req.body.store_name,
        storeSlug: req.body.store_slug,
        storeDescription: req.body.store_description,
        storeLogo: req.body.store_logo,
        storeBanner: req.body.store_banner,
        updatedAt: new Date(),
      })
      .where(eq(vendors.id, req.params.id))
      .returning();

    if (!vendor) return res.status(404).json({ error: "Vendor not found" });
    res.json(vendor);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id/approve", authMiddleware, roleMiddleware("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const [vendor] = await db
      .update(vendors)
      .set({ isApproved: true, updatedAt: new Date() })
      .where(eq(vendors.id, req.params.id))
      .returning();

    if (!vendor) return res.status(404).json({ error: "Vendor not found" });
    res.json({ message: "Vendor approved", vendor });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
