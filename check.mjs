// Reads the public health endpoint and rewrites status.json.
// Booleans and a time only: no error text, no versions.
import fs from "node:fs";
const URL_ = process.env.HEALTH_URL || "https://friendlyinvoice.co.il/api/health";
const WAIT = Number(process.env.RETRY_MS ?? 20000);
async function probe() {
  try {
    const r = await fetch(URL_, { cache: "no-store", signal: AbortSignal.timeout(15000), headers: { "user-agent": "friendlyinvoice-status" } });
    const j = await r.json();
    if (!j || typeof j.checks !== "object") throw new Error("shape");
    const checks = { site: true };
    for (const k of ["database", "storage", "auth"]) checks[k] = j.checks[k]?.ok === true;
    return { ok: Object.values(checks).every(Boolean), checks };
  } catch {
    return { ok: false, checks: { site: false } };
  }
}
let s = await probe();
// One slow answer is not an outage: three misses in a row are.
for (let i = 0; i < 2 && !s.ok; i++) { await new Promise((r) => setTimeout(r, WAIT)); s = await probe(); }
let prev = {};
try { prev = JSON.parse(fs.readFileSync("status.json", "utf8")); } catch {}
fs.writeFileSync("status.json", JSON.stringify({ checkedAt: new Date().toISOString(), ...s }) + "\n");
console.log(s.ok ? "ok" : "down", "previous", prev.ok);
