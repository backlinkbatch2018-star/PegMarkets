// On Cloudflare Workers Builds (WORKERS_CI=1 / CF_PAGES=1) compile the OpenNext worker
// right after install so `npx wrangler deploy` always finds a built project.
import { execSync } from "node:child_process";
if (process.env.WORKERS_CI || process.env.CF_PAGES) {
  execSync("npx opennextjs-cloudflare build", { stdio: "inherit" });
}
