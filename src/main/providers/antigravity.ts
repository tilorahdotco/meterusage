import { copyFile, mkdtemp, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { type Usage, type Tokens, tokens, addTokens, totalTokens, localDay, weekStart, Unavailable } from "../../domain/models";
import { telemetry } from "../../domain/telemetry";
import { antigravityHistory } from "./usage";
import { readFile } from "node:fs/promises";

interface Field { number: number; varint?: number; bytes?: Uint8Array }
// Unknown protobuf values are skipped as byte ranges; no text decoding occurs.
function fields(data: Uint8Array): Field[] {
  let offset = 0; const out: Field[] = [];
  const varint = () => { let value = 0n; for (let shift = 0n; shift < 64n && offset < data.length; shift += 7n) { const b = data[offset++]; value |= BigInt(b & 127) << shift; if (!(b & 128)) return value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : undefined; } };
  while (offset < data.length) {
    const tag = varint(); if (tag === undefined || tag < 8) break;
    const number = Math.floor(tag / 8), wire = tag % 8;
    if (wire === 0) { const v = varint(); if (v === undefined) break; out.push({ number, varint: v }); }
    else if (wire === 2) { const length = varint(); if (length === undefined || length > data.length - offset) break; out.push({ number, bytes: data.subarray(offset, offset + length) }); offset += length; }
    else if (wire === 1 || wire === 5) { const length = wire === 1 ? 8 : 4; if (length > data.length - offset) break; offset += length; }
    else break;
  }
  return out;
}
const message = (fs: Field[], number: number) => { const raw = fs.find(f => f.number === number)?.bytes; return raw && fields(raw); };
const integer = (fs: Field[], number: number) => fs.find(f => f.number === number)?.varint;
export function parseGeneration(data: Uint8Array): Tokens | undefined {
  const model = message(fields(data), 1), usage = model && message(model, 4); if (!usage) return;
  const t = tokens({ input: integer(usage, 2) ?? 0, output: integer(usage, 3) ?? 0, cacheRead: integer(usage, 5) ?? 0, reasoning: integer(usage, 9) ?? 0 }); return totalTokens(t) > 0 ? t : undefined;
}
export function parseStep(data: Uint8Array): { role: "user" | "model"; timestamp: number } | undefined {
  const fs = fields(data), source = integer(fs, 3), created = message(fs, 1), seconds = created && integer(created, 1);
  if ((source !== 4 && source !== 2) || seconds === undefined || seconds <= 1000000000 || seconds >= 4102444800) return;
  return { role: source === 4 ? "user" : "model", timestamp: seconds * 1000 };
}
export interface Conversation { generations: Uint8Array[]; steps: Uint8Array[] }
export function conversationUsage(databases: Conversation[], now: number): Usage {
  const sessions = databases.flatMap(d => {
    const t = d.generations.reduce((sum, raw) => addTokens(sum, parseGeneration(raw) ?? tokens()), tokens());
    const events = d.steps.flatMap(raw => { const event = parseStep(raw); return event ? [event] : []; });
    const userTurns = events.filter(e => e.role === "user").map(e => e.timestamp), lastActivity = events.length ? Math.max(...events.map(e => e.timestamp)) : undefined;
    return totalTokens(t) > 0 || userTurns.length ? [{ tokens: t, userTurns, lastActivity }] : [];
  });
  if (!sessions.length) throw new Unavailable("noData");
  const all = sessions.reduce((sum, s) => addTokens(sum, s.tokens), tokens()), today = localDay(now), week = weekStart(now);
  const sumSince = (at: number) => sessions.filter(s => (s.lastActivity ?? -Infinity) >= at).reduce((sum, s) => addTokens(sum, s.tokens), tokens());
  const todayTokens = sumSince(today), weekTokens = sumSince(week), items = sessions.flatMap(s => { const start = s.userTurns[0] ?? s.lastActivity; return start === undefined ? [] : [{ startedAt: start, endedAt: s.lastActivity, tokens: totalTokens(s.tokens), messageCount: s.userTurns.length }]; });
  return { provider: "antigravity", sessionCount: sessions.length, messageCount: sessions.reduce((n, s) => n + s.userTurns.length, 0), tokens: totalTokens(all) > 0 ? all : undefined, todaySessionCount: sessions.filter(s => s.userTurns.length && s.userTurns[0] >= today).length, todayMessageCount: sessions.flatMap(s => s.userTurns).filter(at => at >= today).length, todayTokens: totalTokens(todayTokens) > 0 ? todayTokens : undefined, weekTokens: totalTokens(weekTokens) > 0 ? weekTokens : undefined, usageWindows: ([ ["last 24h", 1], ["last 7d", 7], ["last 30d", 30] ] as const).map(([label, days]) => { const rs = sessions.filter(s => (s.lastActivity ?? -Infinity) >= now - days * 86400000); return { label, sessionCount: rs.length, messageCount: rs.reduce((n, s) => n + s.userTurns.length, 0), tokens: rs.reduce((t, s) => addTokens(t, s.tokens), tokens()), estimatedCostUSD: 0 }; }), telemetry: telemetry(items, [], now), capturedAt: Math.max(...sessions.map(s => s.lastActivity ?? -Infinity)) === -Infinity ? now : Math.max(...sessions.map(s => s.lastActivity ?? -Infinity)) };
}
export async function readConversations(directory: string, now: number, signal?: AbortSignal): Promise<Usage> {
  signal?.throwIfAborted();
  const { DatabaseSync } = await import("node:sqlite"), databases: Conversation[] = [];
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries.filter(e => e.isFile() && e.name.endsWith(".db")).sort((a, b) => a.name.localeCompare(b.name))) {
    signal?.throwIfAborted();
    const temporary = await mkdtemp(join(tmpdir(), "meterusage-agy-")), target = join(temporary, entry.name), source = join(directory, entry.name);
    try {
      await copyFile(source, target);
      for (const suffix of ["-wal", "-shm"]) { try { await copyFile(source + suffix, target + suffix); } catch (e) { if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e; } }
      // Recover only the private copy. The live DB and its WAL stay untouched.
      const db = new DatabaseSync(target, { readOnly: false });
      try { const blobs = (sql: string) => db.prepare(sql).all().flatMap(r => r.blob instanceof Uint8Array ? [r.blob] : []); databases.push({ generations: blobs("SELECT data AS blob FROM gen_metadata ORDER BY idx"), steps: blobs("SELECT metadata AS blob FROM steps WHERE metadata IS NOT NULL ORDER BY idx") }); } finally { db.close(); }
    } catch { signal?.throwIfAborted(); /* One corrupt conversation does not hide the rest. */ }
    finally { await rm(temporary, { recursive: true, force: true }); }
  }
  return conversationUsage(databases, now);
}
/** Reads only the native CLI's local activity stores. */
export async function nativeAntigravityUsage(root: string, now: number, signal?: AbortSignal): Promise<Usage> {
  signal?.throwIfAborted();
  // Only absent or empty stores mean "not found"; any other error is a failed read the card must show.
  const absent = (e: unknown) => (e as NodeJS.ErrnoException)?.code === "ENOENT" || e instanceof Unavailable && (e.code === "noData" || e.code === "dataNotFound");
  let failed = false;
  try { return await readConversations(join(root, "conversations"), now, signal); } catch (e) { signal?.throwIfAborted(); failed = !absent(e); /* Older native history comes next. */ }
  try { return antigravityHistory(await readFile(join(root, "history.jsonl"), { encoding: "utf8", signal }), now); }
  catch (e) { signal?.throwIfAborted(); throw failed || !absent(e) ? new Unavailable("failed", "Antigravity") : new Unavailable("dataNotFound", "Antigravity usage"); }
}
