// @ts-nocheck -- throwaway e2e proof
import * as CP from "node:child_process"; import * as FS from "node:fs"; import * as OS from "node:os"; import * as P from "node:path";
import { freePort, out as raw, sleep, startServer } from "./e2eSrv.ts"; import { createRequire } from "node:module"; import * as D from "./e2eDesk.ts";
const T0 = Date.now(), win = process.platform === "win32", mac = process.platform === "darwin"; export const MODE = "web";
export const out = (s) => raw(`${D.LABEL} ${MODE} ${((Date.now() - T0) / 1000).toFixed(1)}s ${s}`);
export const kill = (c) => { if (win) CP.spawnSync("taskkill", ["/pid", String(c.pid), "/T", "/F"]); else try { process.kill(-c.pid, "SIGKILL"); } catch {} };
export const build = () => { if (process.env.E2E_BUILT !== "1" && MODE !== "server") D.build(D.LABEL); };
/** The real app over its own debugging port: unpackaged by default, E2E_EXE for a package. MODE=server is the plain server. */
export async function start(root, settings, extra = {}) {
  const home = P.join(root, "home"), ud = P.join(home, "userdata"); FS.mkdirSync(ud, { recursive: true }); FS.writeFileSync(P.join(ud, "settings.json"), JSON.stringify(settings));
  const s = await startServer(home, extra), { environmentId } = await (await fetch(`${s.origin}/.well-known/t3/environment`)).json(), { chromium } = createRequire(P.join(D.repo, "apps/web/package.json"))("playwright");
  const b = await chromium.launch(), page = await (await b.newContext({ viewport: { width: 1300, height: 860 }, colorScheme: "light" })).newPage(); page.setDefaultTimeout(20000);
  const pr = D.deskCli(home, ["pair"]), tok = /#token=([^\s\x1b]+)/.exec(pr.stdout + pr.stderr)[1]; await page.goto(`${s.origin}/pair#token=${tok}`); await sleep(4000);
  await page.evaluate(() => { const k = "t3code:client-settings:v1", n = JSON.parse(localStorage.getItem(k) ?? "{}"); localStorage.setItem(k, JSON.stringify({ ...n, onboardingCompletedAt: new Date().toISOString() })); }); await page.goto(s.origin); await sleep(3000);
  raw(`${D.LABEL} browser Chromium ${b.version()} at ${s.origin.replace(/\d+$/, "<port>")}, desktopBridge ${await page.evaluate(() => typeof window.desktopBridge)}`);
  return { home, origin: s.origin, environmentId, page, log: s.text, go: async (h) => { await page.goto(s.origin + h.slice(1)); await sleep(1500); }, close: async () => { await b.close().catch(() => {}); try { process.kill(s.child.pid, "SIGKILL"); } catch {} await sleep(800); } };
}
export const guard = async (name, f) => { try { await f(); } catch (e) { out(`STOPPED ${name}: ${String(e.stack ?? e).slice(0, 1100).replace(/\n/g, " / ")}`); } };
