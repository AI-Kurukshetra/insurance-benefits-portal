import fs from "fs";
import path from "path";

const projectRoot = process.cwd();
const sonnerDist = path.join(projectRoot, "node_modules", "sonner", "dist");
const cjsPath = path.join(sonnerDist, "index.js");
const esmPath = path.join(sonnerDist, "index.mjs");

if (!fs.existsSync(cjsPath)) {
  console.warn("[fix-sonner] sonner dist not found, skipping.");
  process.exit(0);
}

if (!fs.existsSync(esmPath)) {
  const content = `import pkg from "./index.js";\n\nexport const Toaster = pkg.Toaster;\nexport const toast = pkg.toast;\nexport const useSonner = pkg.useSonner;\nexport default pkg;\n`;
  fs.writeFileSync(esmPath, content, "utf8");
  console.log("[fix-sonner] Created index.mjs for sonner ESM export.");
}
