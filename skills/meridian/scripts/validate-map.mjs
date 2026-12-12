#!/usr/bin/env node
// Shape check for meridian artifacts — the parts route.md and PLAN.template.md fix, nothing more.
//   node validate-map.mjs map  <file|->   map body: the seven sections, in order; the Decision log and Frontier
//                                         tables unbroken; Decision log row numbers and Via values
//   node validate-map.mjs item <file|->   route item body: required headings in order, checkbox criteria,
//                                         Known locations entries that name their source, no paths where they rot
// `-` reads stdin, so a tracker body pipes in: gh issue view <n> --json body --jq .body | node validate-map.mjs item -
// Needs only Node; a repo without it skips the check and says so (see SKILL.md § The map check).
// Prints `ERROR <rule> — <detail>` and `WARN <rule> — <detail>` lines, then one summary line:
// `OK`, `OK — <n> warning(s)`, or `REJECTED — <n> error(s)[, <n> warning(s)]`. No summary line means it did not run.
// Exit 0: OK (warnings allowed). Exit 1: REJECTED — at least one ERROR. Exit 2: usage or unreadable input, on stderr.
import { readFileSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

const MAP_SECTIONS = ["Destination", "Bearings", "Decision log", "Frontier", "Fog", "Ruled out", "Route"];
const ITEM_SECTIONS = ["Parent", "What to build", "Acceptance criteria", "Blocked by", "Seams", "Known locations", "From decisions"];
const VIA = /^[JRETI](→[JRETI])*$/; // a type, or a chain such as R→J when research turned into a judgment
const PATHISH = /(^|[\s`(])[\w.-]+\/[\w./-]*\.[a-z]{1,5}(:\d+)?\b/i;

function sections(body) {
  const out = [];
  for (const [i, line] of body.split("\n").entries()) {
    const h = line.match(/^## (.+?)\s*$/);
    if (h) out.push({ name: h[1], line: i + 1, text: [], lines: [] });
    else if (out.length) {
      out.at(-1).text.push(line);
      out.at(-1).lines.push({ no: i + 1, text: line });
    }
  }
  return out;
}

function inOrder(found, wanted, report) {
  let last = -1;
  for (const name of wanted) {
    const at = found.findIndex((s) => s.name === name);
    if (at === -1) {
      report("ERROR", "section-missing", `## ${name}`);
      continue;
    }
    if (at < last) report("ERROR", "section-order", `## ${name} (line ${found[at].line}) is out of order`);
    last = Math.max(last, at);
  }
}

// The rows of a section's table: every `|` line after the header and delimiter rows. Markdown ends a
// table at the first line that is not a row, so a `|` line after that renders as text, not as a row:
// reported as a split, and the rows past it are still returned so each one is checked.
function tableRows(section, report) {
  const rows = [];
  let state = "before"; // before → header → body → after
  for (const { no, text } of section.lines) {
    const isRow = text.trimStart().startsWith("|");
    if (state === "before") {
      if (isRow) state = "header";
    } else if (state === "header") {
      state = isRow ? "body" : "after"; // the delimiter row
    } else if (isRow) {
      if (state === "after") {
        report("ERROR", "table-split", `## ${section.name} table ends before line ${no}; that row and any after it render outside the table — remove the break`);
        state = "body";
      }
      rows.push({ no, text });
    } else if (state === "body" || text.trim() === "") {
      state = "after";
    }
  }
  return rows;
}

export function validateMap(body) {
  const issues = [];
  const report = (level, rule, detail) => issues.push({ level, rule, detail });
  const found = sections(body);
  inOrder(found, MAP_SECTIONS, report);
  const frontier = found.find((s) => s.name === "Frontier");
  if (frontier) tableRows(frontier, report);
  const log = found.find((s) => s.name === "Decision log");
  for (const { no, text } of log ? tableRows(log, report) : []) {
    const cells = text.split("|").map((c) => c.trim());
    if (cells.length < 5) continue;
    if (!/^\d+$/.test(cells[1])) report("WARN", "row-number", `Decision log row at line ${no} has # "${cells[1]}" — number every row`);
    const via = cells[cells.length - 2];
    if (!VIA.test(via)) report("WARN", "via", `Decision log row ${cells[1]} (line ${no}) has Via "${via}"`);
  }
  return issues;
}

export function validateItem(body) {
  const issues = [];
  const report = (level, rule, detail) => issues.push({ level, rule, detail });
  const found = sections(body);
  inOrder(found, ITEM_SECTIONS, report);
  const get = (name) => found.find((s) => s.name === name)?.text.join("\n").trim() ?? null;

  const criteria = get("Acceptance criteria");
  if (criteria !== null && !/^- \[[ xX]\] /m.test(criteria)) {
    report("ERROR", "criteria", "Acceptance criteria has no `- [ ]` line");
  }
  const seams = get("Seams");
  if (seams !== null && !seams) report("ERROR", "seams", "Seams is empty");

  const locations = get("Known locations");
  if (locations !== null && !/^\**None established\.?\**$/.test(locations)) {
    const entries = locations.split("\n").filter((l) => l.startsWith("- "));
    if (!entries.length) report("ERROR", "locations", "Known locations is neither entries nor `None established.`");
    for (const e of entries) {
      if (!/\bfrom:\s*\S/.test(e)) report("ERROR", "locations-source", `entry names no source: ${e.slice(0, 80)}`);
    }
  }
  for (const name of ["What to build", "Acceptance criteria"]) {
    const text = get(name);
    if (text && PATHISH.test(text)) report("WARN", "path-rots", `a file path in ## ${name} — paths belong in Known locations`);
  }
  return issues;
}

// Run as a script, not imported. Compared as resolved file URLs: a basename match on "/" never
// fires on Windows, and a check that silently does nothing reads as a clean one.
function invokedDirectly() {
  try {
    return Boolean(process.argv[1]) && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  const [kind, src] = process.argv.slice(2);
  if (!["map", "item"].includes(kind) || !src) {
    console.error("usage: validate-map.mjs map|item <file|->");
    process.exit(2);
  }
  let body;
  try {
    body = readFileSync(src === "-" ? 0 : src, "utf8");
  } catch (e) {
    console.error(`validate-map: unreadable input — ${e.message}`);
    process.exit(2);
  }
  const issues = kind === "map" ? validateMap(body) : validateItem(body);
  for (const i of issues) console.log(`${i.level} ${i.rule} — ${i.detail}`);
  const count = (level, word) => {
    const n = issues.filter((i) => i.level === level).length;
    return n ? `${n} ${word}${n === 1 ? "" : "s"}` : "";
  };
  const errors = count("ERROR", "error");
  const warnings = count("WARN", "warning");
  if (errors) console.log(`REJECTED — ${[errors, warnings].filter(Boolean).join(", ")}`);
  else console.log(warnings ? `OK — ${warnings}` : "OK");
  process.exit(errors ? 1 : 0);
}
