import app from "./app";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

if (process.env.NODE_ENV === "development") {
  const { createServer } = await import("vite");
  const marketplaceRoot = path.resolve(__dirname, "../../marketplace");
  const vite = await createServer({
    root: marketplaceRoot,
    configFile: path.resolve(marketplaceRoot, "vite.config.ts"),
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const { default: serveStatic } = await import("serve-static");
  const distPath = path.resolve(__dirname, "../../marketplace/dist/public");
  app.use(serveStatic(distPath));
  app.get("*", (_req: any, res: any) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
