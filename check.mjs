// Runs on every change (see .github/workflows/check.yml). Try it yourself: node check.mjs
import fs from "node:fs"; import { execFileSync } from "node:child_process";
const html = fs.readFileSync("index.html", "utf8"), bad = [], ok = (test, message) => test || bad.push(message);
const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]), ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
for (const r of refs) {
  if (r.startsWith("#")) ok(ids.includes(r.slice(1)), `link to a missing section: ${r}`);
  else if (!/^(https?:|mailto:)/.test(r)) ok(fs.existsSync(r.split(/[?#]/)[0]), `missing file: ${r}`);
}
ids.filter((id, i) => ids.indexOf(id) !== i).forEach(id => bad.push(`the id "${id}" is used twice`));
for (const s of ["shop", "customer", "rider"]) for (const l of ["te", "en"]) ok(fs.existsSync(`img/kw-${s}-${l}.webp`), `missing Kwiko screen: ${s} ${l}`);
for (const f of fs.readdirSync(".").filter(f => f.endsWith(".js"))) { try { execFileSync("node", ["--check", f], { stdio: "pipe" }); } catch (e) { bad.push(`${f} has an error: ${e.stderr}`); } }
ok(fs.readFileSync("CNAME", "utf8").trim() === "raghavendrakothapalli.in", "CNAME has changed, so the domain would stop working");
ok(!/\+91[\s\d-]{8,}/.test(html), "a phone number is on the page");
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`All good: ${refs.length} links and files, ${ids.length} ids.`);
