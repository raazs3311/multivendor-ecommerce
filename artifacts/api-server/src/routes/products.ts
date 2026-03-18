import { Router, Request, Response } from "express";
import { eq, ilike, and, gte, lte, desc, sql } from "drizzle-orm";
import { db } from "@workspace/db";
import { products, categories, vendors } from "@workspace/db/schema";
import { authMiddleware, AuthRequest } from "../middleware/auth.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    const { search, category, minPrice, maxPrice, page = 1, limit = 20 } = req.query as any;

    const conditions: any[] = [eq(products.isActive, true)];
    if (search) conditions.push(ilike(products.name, `%${search}%`));
    if (minPrice) conditions.push(gte(products.price, minPrice));
    if (maxPrice) conditions.push(lte(products.price, maxPrice));

    if (category) {
      const [cat] = await db.select().from(categories).where(eq(categories.slug, category));
      if (cat) conditions.push(eq(products.categoryId, cat.id));
    }

    const offset = (Number(page) - 1) * Number(limit);

    const result = await db
      .select({
        id: products.id,
        vendorId: products.vendorId,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        images: products.images,
        categoryId: products.categoryId,
        stock: products.stock,
        isActive: products.isActive,
        isFeatured: products.isFeatured,
        rating: products.rating,
        reviewCount: products.reviewCount,
        tags: products.tags,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        categoryName: categories.name,
        storeName: vendors.storeName,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .leftJoin(vendors, eq(products.vendorId, vendors.id))
      .where(and(...conditions))
      .orderBy(desc(products.createdAt))
      .limit(Number(limit))
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .where(and(...conditions));

    res.json({
      products: result,
      page: Number(page),
      limit: Number(limit),
      total: Number(countResult?.count ?? 0),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const [result] = await db
      .select({
        id: products.id,
        vendorId: products.vendorId,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        images: products.images,
        categoryId: products.categoryId,
        stock: products.stock,
        isActive: products.isActive,
        isFeatured: products.isFeatured,
        rating: products.rating,
        reviewCount: products.reviewCount,
        tags: products.tags,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt,
        categoryName: categories.name,
        storeName: vendors.storeName,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .leftJoin(vendors, eq(products.vendorId, vendors.id))
      .where(eq(products.slug, req.params.slug));

    if (!result) return res.status(404).json({ error: "Product not found" });
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const [vendor] = await db.select().from(vendors).where(eq(vendors.userId, req.userId!));
    if (!vendor) return res.status(403).json({ error: "Not a vendor" });

    const [product] = await db
      .insert(products)
      .values({
        vendorId: vendor.id,
        name: req.body.name,
        slug: req.body.slug,
        description: req.body.description,
        price: req.body.price,
        compareAtPrice: req.body.compare_at_price,
        images: req.body.images || [],
        categoryId: req.body.category_id,
        stock: req.body.stock || 0,
        tags: req.body.tags || [],
        variations: req.body.variations || [],
      })
      .returning();

    res.status(201).json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const [product] = await db
      .update(products)
      .set({ ...req.body, updatedAt: new Date() })
      .where(eq(products.id, req.params.id))
      .returning();
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await db.delete(products).where(eq(products.id, req.params.id));
    res.json({ message: "Product deleted" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
