import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { users, profiles, userRoles } from "@workspace/db/schema";
import { authMiddleware, signToken, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { email, password, full_name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const existing = await db.select().from(users).where(eq(users.email, email));
    if (existing.length > 0) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [user] = await db.insert(users).values({ email, passwordHash }).returning();

    await db.insert(profiles).values({ userId: user.id, fullName: full_name || "" });
    await db.insert(userRoles).values({ userId: user.id, role: "buyer" });

    const token = signToken(user.id, ["buyer"]);
    res.status(201).json({ token, user: { id: user.id, email: user.email, roles: ["buyer"] } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const roleRows = await db.select().from(userRoles).where(eq(userRoles.userId, user.id));
    const roles = roleRows.map((r) => r.role);

    const token = signToken(user.id, roles);
    res.json({ token, user: { id: user.id, email: user.email, roles } });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/profile", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, req.userId!));
    if (!profile) return res.status(404).json({ error: "Profile not found" });
    res.json(profile);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/profile", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { full_name, phone, avatar_url, address } = req.body;
    const [updated] = await db
      .update(profiles)
      .set({ fullName: full_name, phone, avatarUrl: avatar_url, address, updatedAt: new Date() })
      .where(eq(profiles.userId, req.userId!))
      .returning();
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
