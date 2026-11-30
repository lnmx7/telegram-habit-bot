"use strict";
/* بوت متتبّع العادات لتلجرام — grammY
   /newhabit اسم · /habits (أزرار تسجيل اليوم) · /week · /remind 21:00 · /tz +3
   يحسب السلسلة (streak) لكل عادة ويرسل تذكير يومي بالعادات الباقية. */
const fs = require("fs"), path = require("path");
try { for (const l of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*?)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); } } catch {}
const { Bot, InlineKeyboard } = require("grammy");

const TOKEN = process.env.BOT_TOKEN;
if (!TOKEN) { console.error("ضع BOT_TOKEN في ملف .env (انسخ .env.example إلى .env)"); process.exit(1); }
const DEF_TZ = Number.isFinite(Number(process.env.TZ_OFFSET)) && process.env.TZ_OFFSET !== "" ? Number(process.env.TZ_OFFSET) : 3;
const MAX_HABITS = 10;

const DB = path.join(__dirname, "data.json");
let db = { users: {} };
try { db = JSON.parse(fs.readFileSync(DB, "utf8")); } catch {}
if (!db.users) db.users = {};
const save = () => { const t = DB + ".tmp"; fs.writeFileSync(t, JSON.stringify(db)); fs.renameSync(t, DB); };
const U = id => db.users[id] || (db.users[id] = { tz: DEF_TZ, time: "", last: 0, nid: 1, habits: [] });
const esc = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
const dayOf = u => Math.floor((Date.now() + u.tz * 36e5) / 864e5); /* رقم اليوم عند المستخدم */
const mins = u => { const l = new Date(Date.now() + u.tz * 36e5); return l.getUTCHours() * 60 + l.getUTCMinutes(); }; /* دقائق اليوم عند المستخدم */
const remMin = u => { const [h, m] = u.time.split(":"); return +h * 60 + +m; };
const streak = (h, today) => { const s = new Set(h.d); let d = s.has(today) ? today : today - 1, n = 0; while (s.has(d)) { n++; d--; } return n; };

const bot = new Bot(TOKEN);
bot.use(async (ctx, next) => { if (ctx.chat && ctx.chat.type !== "private") return; return next(); });

function view(u) {
  const t = dayOf(u);
  if (!u.habits.length) return { text: "ما عندك عادات بعد. أضف أول واحدة:\n/newhabit قراءة 20 دقيقة", kb: undefined };
  const kb = new InlineKeyboard(); let done = 0;
  const lines = u.habits.map(h => { const ok = h.d.includes(t); if (ok) done++; kb.text(`${ok ? "✅" : "⬜"} ${h.n.slice(0, 28)}`, `t:${h.id}`).row(); const s = streak(h, t); return `${ok ? "✅" : "⬜"} <b>${esc(h.n)}</b>${s ? ` — 🔥 ${s}` : ""}`; });
  return { text: `📅 <b>عاداتك اليوم</b> (${done}/${u.habits.length})\n\n${lines.join("\n")}\n\nاضغط على العادة لتسجيلها (واضغط مرة ثانية للتراجع).`, kb };
}

bot.command(["start", "help"], ctx => ctx.reply(
  "🔥 <b>متتبّع العادات</b>\n\n/newhabit اسم — أضف عادة جديدة\n/habits — عاداتك واليوم (أزرار للتسجيل)\n/week — آخر 7 أيام\n/delhabit رقم — احذف عادة\n/remind 21:00 — تذكير يومي (أو /remind off)\n/tz +3 — فرق توقيتك عن UTC",
  { parse_mode: "HTML" }));

bot.command("newhabit", ctx => {
  const n = ctx.match.trim().slice(0, 40); if (!n) return ctx.reply("اكتب اسم العادة: /newhabit شرب الماء");
  const u = U(ctx.chat.id); if (u.habits.length >= MAX_HABITS) return ctx.reply(`❌ الحد الأقصى ${MAX_HABITS} عادات.`);
  u.habits.push({ id: u.nid++, n, d: [] }); save();
  return ctx.reply(`✅ تمت إضافة «${n}». افتح /habits وسجّل اليوم.`);
});
bot.command("habits", ctx => { const { text, kb } = view(U(ctx.chat.id)); return ctx.reply(text, { parse_mode: "HTML", reply_markup: kb }); });
bot.callbackQuery(/^t:(\d+)$/, async ctx => {
  const u = U(ctx.chat.id), h = u.habits.find(x => x.id === +ctx.match[1]), t = dayOf(u);
  if (!h) return ctx.answerCallbackQuery({ text: "العادة محذوفة" });
  const k = h.d.indexOf(t); if (k >= 0) h.d.splice(k, 1); else h.d.push(t);
  h.d = h.d.filter(d => d > t - 120).sort((a, b) => a - b); save(); /* نحتفظ بآخر 120 يوم فقط */
  await ctx.answerCallbackQuery({ text: k >= 0 ? "تم التراجع" : "أحسنت! 💪" });
  const { text, kb } = view(u); return ctx.editMessageText(text, { parse_mode: "HTML", reply_markup: kb }).catch(() => {});
});
bot.command("week", ctx => {
  const u = U(ctx.chat.id), t = dayOf(u); if (!u.habits.length) return ctx.reply("ما عندك عادات. أضف واحدة بـ /newhabit");
  const lines = u.habits.map(h => { let r = ""; for (let d = t - 6; d <= t; d++) r += h.d.includes(d) ? "🟩" : "⬜"; return `<b>${esc(h.n)}</b>\n${r}  (${h.d.filter(d => d > t - 7).length}/7)`; });
  return ctx.reply("📊 <b>آخر 7 أيام</b> (الأقدم ← اليوم)\n\n" + lines.join("\n\n"), { parse_mode: "HTML" });
});
bot.command("delhabit", ctx => {
  const u = U(ctx.chat.id), id = parseInt(ctx.match, 10);
  if (!id) return ctx.reply("اكتب رقم العادة: /delhabit 2\n\n" + (u.habits.map(h => `${h.id} — ${h.n}`).join("\n") || "ما عندك عادات."));
  const k = u.habits.findIndex(h => h.id === id); if (k < 0) return ctx.reply("ما لقيت عادة بهالرقم.");
  const [h] = u.habits.splice(k, 1); save(); return ctx.reply(`🗑 تم حذف «${h.n}».`);
});
bot.command("remind", ctx => {
  const v = ctx.match.trim().toLowerCase(), u = U(ctx.chat.id);
  if (v === "off") { u.time = ""; save(); return ctx.reply("🔕 تم إيقاف التذكير."); }
  const m = /^(\d{1,2}):(\d{2})$/.exec(v);
  if (!m || +m[1] > 23 || +m[2] > 59) return ctx.reply("اكتب الوقت هيك: /remind 21:00\nأو /remind off للإيقاف.\n" + (u.time ? `التذكير الحالي: ${u.time}` : ""));
  u.time = String(+m[1]).padStart(2, "0") + ":" + m[2]; u.last = mins(u) >= remMin(u) ? dayOf(u) : 0; save(); /* لو الوقت مرّ اليوم يبدأ التذكير من بكرة */
  return ctx.reply(`⏰ تمام، رح أذكّرك كل يوم الساعة ${u.time} (توقيت UTC${u.tz >= 0 ? "+" : ""}${u.tz}). غيّر توقيتك بـ /tz إذا لزم.`);
});
bot.command("tz", ctx => {
  const u = U(ctx.chat.id), v = Number(ctx.match.trim());
  if (!ctx.match.trim() || !Number.isFinite(v) || v < -12 || v > 14) return ctx.reply(`اكتب فرق توقيتك عن UTC، مثال: /tz +3\nالحالي: UTC${u.tz >= 0 ? "+" : ""}${u.tz}`);
  u.tz = v; u.last = u.time && mins(u) >= remMin(u) ? dayOf(u) : 0; save(); return ctx.reply(`✅ توقيتك الآن UTC${v >= 0 ? "+" : ""}${v}`);
});

/* ---------- التذكير اليومي (فحص كل دقيقة) ---------- */
let busy = false;
async function tick() {
  if (busy) return; busy = true;
  try {
    for (const [id, u] of Object.entries(db.users)) {
      if (!u.time || !u.habits.length) continue;
      const t = dayOf(u), late = mins(u) - remMin(u);
      if (late < 0 || u.last === t) continue; /* لسا ما حان الوقت، أو أُرسل اليوم */
      u.last = t; save();
      if (late > 180) continue; /* البوت كان طافي وقت التذكير: نتخطى اليوم */
      const left = u.habits.filter(h => !h.d.includes(t)); if (!left.length) continue;
      await bot.api.sendMessage(id, "⏰ <b>تذكير</b> — باقي لك اليوم:\n\n" + left.map(h => `⬜ ${esc(h.n)}${streak(h, t) ? ` (🔥 ${streak(h, t)})` : ""}`).join("\n") + "\n\nافتح /habits وسجّل إنجازك.", { parse_mode: "HTML" }).catch(e => { if (e && e.error_code === 403) { u.time = ""; save(); } });
    }
  } catch (e) { console.error("tick:", e.message); } finally { busy = false; }
}

bot.catch(e => console.error("bot error:", e.message));
setInterval(tick, 60 * 1000);
bot.start({ drop_pending_updates: true, onStart: i => console.log(`✅ @${i.username} شغّال`) });
