import express from "express";
import cors from "cors";
import { db, type GoLink } from "./db";
import { linksRouter } from "./routes/links";
import { requestContext } from "./middleware/requestContext";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { RESERVED_SLUGS } from "./validation";

const PORT = Number(process.env.PORT) || 4000;
// Where to send people who visit a go-link that doesn't exist yet.
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestContext);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/links", linksRouter);

// Root-level redirect: this is the actual "go/<slug>" behavior. In a real
// deployment, internal DNS would point the bare hostname "go" at this
// service so employees can type "go/oncall" directly into a browser.
app.get("/:slug", (req, res) => {
  const slug = req.params.slug.toLowerCase();

  if (RESERVED_SLUGS.has(slug)) {
    res.status(404).json({ error: "Not found", requestId: req.requestId });
    return;
  }

  const link = db.prepare(`SELECT * FROM links WHERE slug = ?`).get(slug) as GoLink | undefined;

  if (!link) {
    const notFoundUrl = new URL("/not-found", FRONTEND_URL);
    notFoundUrl.searchParams.set("slug", slug);
    res.redirect(302, notFoundUrl.toString());
    return;
  }

  const now = new Date().toISOString();
  db.prepare(`UPDATE links SET click_count = click_count + 1, last_visited_at = ? WHERE slug = ?`).run(
    now,
    slug
  );

  // 302 (not 301) so browsers always re-check with the service rather than
  // permanently caching a redirect target that an owner may later update.
  res.redirect(302, link.destination_url);
});

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(JSON.stringify({ event: "server_started", port: PORT }));
});
