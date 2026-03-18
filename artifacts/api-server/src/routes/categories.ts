import { Router, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { categories } from "@workspace/db/schema";
import { authMiddleware, roleMiddleware, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  try {
    const result = await db.select().from(categories).orderBy(categories.sortOrder);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authMiddleware, roleMiddleware("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const [category] = await db
      .insert(categories)
      .values({
        name: req.body.name,
        slug: req.body.slug,
        description: req.body.description,
        imageUrl: req.body.image_url,
        parentId: req.body.parent_id,
        sortOrder: req.body.sort_order || 0,
      })
      .returning();
    res.status(201).json(category);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authMiddleware, roleMiddleware("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const [category] = await db
      .update(categories)
      .set({ name: req.body.name, slug: req.body.slug, description: req.body.description, imageUrl: req.body.image_url, sortOrder: req.body.sort_order })
      .where(eq(categories.id, req.params.id))
      .returning();
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json(category);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authMiddleware, roleMiddleware("admin"), async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(categories).where(eq(categories.id, req.params.id));
    res.json({ message: "Category deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
