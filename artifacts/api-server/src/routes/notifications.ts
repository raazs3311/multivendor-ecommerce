import { Router, Response } from "express";
import { eq, and } from "drizzle-orm";
import { db } from "@workspace/db";
import { notifications } from "@workspace/db/schema";
import { authMiddleware, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);

router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query.notifications.findMany({
      where: eq(notifications.userId, req.userId!),
      orderBy: (n, { desc }) => [desc(n.createdAt)],
      limit: 50,
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/read-all", async (req: AuthRequest, res: Response) => {
  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, req.userId!), eq(notifications.isRead, false)));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id/read", async (req: AuthRequest, res: Response) => {
  try {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, req.params.id), eq(notifications.userId, req.userId!)));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
