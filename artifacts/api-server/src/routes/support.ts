import { Router, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { supportTickets, supportTicketMessages } from "@workspace/db/schema";
import { authMiddleware, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.use(authMiddleware);

router.get("/tickets", async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query.supportTickets.findMany({
      where: eq(supportTickets.userId, req.userId!),
      orderBy: (t, { desc }) => [desc(t.createdAt)],
      with: { messages: true },
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/tickets", async (req: AuthRequest, res: Response) => {
  try {
    const [ticket] = await db
      .insert(supportTickets)
      .values({
        userId: req.userId!,
        subject: req.body.subject,
        description: req.body.description,
        priority: req.body.priority || "medium",
      })
      .returning();
    res.status(201).json(ticket);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/tickets/:id/messages", async (req: AuthRequest, res: Response) => {
  try {
    const result = await db.query.supportTicketMessages.findMany({
      where: eq(supportTicketMessages.ticketId, req.params.id),
      orderBy: (m, { asc }) => [asc(m.createdAt)],
    });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/tickets/:id/messages", async (req: AuthRequest, res: Response) => {
  try {
    const [message] = await db
      .insert(supportTicketMessages)
      .values({
        ticketId: req.params.id,
        userId: req.userId!,
        message: req.body.message,
      })
      .returning();
    res.status(201).json(message);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/tickets/:id/status", async (req: AuthRequest, res: Response) => {
  try {
    const [ticket] = await db
      .update(supportTickets)
      .set({ status: req.body.status, updatedAt: new Date() })
      .where(eq(supportTickets.id, req.params.id))
      .returning();
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });
    res.json(ticket);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
