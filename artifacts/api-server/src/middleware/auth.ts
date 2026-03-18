import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
  userId?: string;
  userRoles?: string[];
}

const JWT_SECRET = process.env.JWT_SECRET || "marketplace-hub-secret-key-change-in-production";

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.replace("Bearer ", "");
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string; roles: string[] };

    req.userId = decoded.userId;
    req.userRoles = decoded.roles;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

export const roleMiddleware = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRoles || !req.userRoles.some((role) => allowedRoles.includes(role))) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
};

export const signToken = (userId: string, roles: string[]): string => {
  return jwt.sign({ userId, roles }, JWT_SECRET, { expiresIn: "7d" });
};
