import { Router } from "express";
import { db, type GoLink } from "../db";
import { createLinkSchema } from "../validation";
import { asyncHandler } from "../asyncHandler";
import { HttpError } from "../middleware/errorHandler";

export const linksRouter = Router();

// GET /api/links?q=search -> list shortcuts, optionally filtered, most recent first
linksRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";

    const rows = q
      ? (db
          .prepare(
            `SELECT * FROM links
             WHERE lower(slug) LIKE ? OR lower(destination_url) LIKE ? OR lower(coalesce(description, '')) LIKE ?
             ORDER BY created_at DESC`
          )
          .all(`%${q}%`, `%${q}%`, `%${q}%`) as GoLink[])
      : (db.prepare(`SELECT * FROM links ORDER BY created_at DESC`).all() as GoLink[]);

    res.json({ links: rows });
  })
);

// POST /api/links -> create a new shortcut
linksRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createLinkSchema.parse(req.body);

    const existing = db.prepare(`SELECT slug FROM links WHERE slug = ?`).get(input.slug);
    if (existing) {
      throw new HttpError(409, `go/${input.slug} already exists`);
    }

    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO links (slug, destination_url, description, created_at, updated_at, click_count, last_visited_at)
       VALUES (?, ?, ?, ?, ?, 0, NULL)`
    ).run(input.slug, input.destination_url, input.description ?? null, now, now);

    const created = db.prepare(`SELECT * FROM links WHERE slug = ?`).get(input.slug) as GoLink;
    res.status(201).json({ link: created });
  })
);

// DELETE /api/links/:slug -> remove a shortcut
linksRouter.delete(
  "/:slug",
  asyncHandler(async (req, res) => {
    const slug = req.params.slug.toLowerCase();
    const result = db.prepare(`DELETE FROM links WHERE slug = ?`).run(slug);
    if (result.changes === 0) {
      throw new HttpError(404, `go/${slug} does not exist`);
    }
    res.status(204).send();
  })
);
