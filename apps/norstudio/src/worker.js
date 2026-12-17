import { INDEX, LOGIN } from "./page.js";

const ROLES = ["ad", "gb", "il"];
const enc = new TextEncoder();

async function sha(text) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });
const html = (body) =>
  new Response(body, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "x-frame-options": "DENY",
      "referrer-policy": "no-referrer",
      "x-content-type-options": "nosniff",
    },
  });

function cookie(req, name) {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? m[1] : "";
}
async function authed(req, env) {
  if (env.PASSCODE) {
    const want = await sha(env.PASSCODE + ":norstudio");
    return same(cookie(req, "ns"), want);
  }
  // Tanpa kode akses: hanya lolos kalau Cloudflare Access sudah memverifikasi email.
  return !!req.headers.get("cf-access-authenticated-user-email");
}
// SVG dari role dianggap tidak tepercaya: dibuang semua yang bisa menjalankan kode atau memuat sumber luar.
function cleanSvg(raw) {
  let s = String(raw || "").trim();
  if (s.length > 30000 || !/^<svg[\s>]/i.test(s)) return null;
  const tags = "script|foreignObject|iframe|object|embed|image|audio|video|use|a|animate|animateTransform|animateMotion|set|style|link|meta|base";
  for (let i = 0; i < 4; i++) {
    s = s
      .replace(/<\?[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[\s\S]*?>/gi, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "")
      .replace(new RegExp("<(" + tags + ")\\b[\\s\\S]*?(?:</\\1\\s*>|/>)", "gi"), "")
      .replace(new RegExp("</?(?:" + tags + ")\\b[^>]*>", "gi"), "")
      .replace(/\s(?:on[a-z]+|href|xlink:href|src|srcset|action|formaction)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/url\(\s*(?!['"]?\s*#)[^)]*\)/gi, "none")
      .replace(/javascript:|data:text|vbscript:/gi, "");
  }
  if (!/^<svg[\s>]/i.test(s)) return null;
  if (!/<svg[^>]*\sxmlns\s*=/i.test(s)) s = s.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  return s;
}
async function agentOk(req, env) {
  const h = req.headers.get("authorization") || "";
  return !!env.AGENT_TOKEN && h.startsWith("Bearer ") && same(h.slice(7), env.AGENT_TOKEN);
}

async function getSetting(env, key, fallback) {
  const r = await env.DB.prepare("SELECT value FROM settings WHERE key=?").bind(key).first();
  return r ? JSON.parse(r.value) : fallback;
}
async function setSetting(env, key, value) {
  await env.DB.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value")
    .bind(key, JSON.stringify(value)).run();
}
async function state(env) {
  const permission = await getSetting(env, "permission", { until: 0, roles: [] });
  const [src, act, notes, ap, lv, gal] = await Promise.all([
    env.DB.prepare("SELECT id,title,url,roles,kind FROM sources ORDER BY created_at, title").all(),
    env.DB.prepare("SELECT role,ts,text FROM activity ORDER BY ts DESC LIMIT 60").all(),
    env.DB.prepare("SELECT role,ts,title,body FROM notes ORDER BY ts DESC LIMIT 60").all(),
    env.DB.prepare("SELECT id,role,ts,text,why,status FROM approvals ORDER BY ts DESC LIMIT 20").all(),
    env.DB.prepare("SELECT role,state,text,tabs,ts FROM live").all(),
    env.DB.prepare("SELECT id,role,ts,title,note FROM gallery ORDER BY ts DESC LIMIT 60").all(),
  ]);
  return {
    permission,
    sources: src.results.map((s) => ({ ...s, roles: s.roles.split(",").filter(Boolean) })),
    activity: act.results,
    notes: notes.results,
    approvals: ap.results,
    gallery: gal.results,
    live: lv.results.map((r) => {
      let tabs = [];
      try { tabs = JSON.parse(r.tabs); } catch {}
      return { role: r.role, state: r.state, text: r.text, ts: r.ts, tabs };
    }),
  };
}
function cleanRoles(list) {
  const r = (Array.isArray(list) ? list : []).filter((x) => ROLES.includes(x));
  return [...new Set(r)];
}

async function api(req, env, path) {
  const method = req.method;
  if (method !== "GET" && req.headers.get("x-ns") !== "1") return json({ error: "Permintaan ditolak." }, 400);

  if (path === "login" && method === "POST") {
    if (!env.PASSCODE) return json({ error: "Login kode akses tidak aktif." }, 400);
    const now = Date.now();
    const fails = (await getSetting(env, "fails", { n: 0, t: 0 }));
    const f = now - fails.t > 600000 ? { n: 0, t: now } : fails;
    if (f.n >= 8) return json({ error: "Terlalu banyak percobaan." }, 429);
    let body = {};
    try { body = await req.json(); } catch {}
    const ok = same(String(body.passcode || ""), env.PASSCODE);
    if (!ok) {
      await setSetting(env, "fails", { n: f.n + 1, t: f.t || now });
      return json({ error: "Salah." }, 401);
    }
    await setSetting(env, "fails", { n: 0, t: now });
    const val = await sha(env.PASSCODE + ":norstudio");
    return json({ ok: true }, 200, { "set-cookie": "ns=" + val + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000" });
  }
  if (path === "logout" && method === "POST") {
    return json({ ok: true }, 200, { "set-cookie": "ns=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" });
  }

  // Endpoint untuk role terjadwal (ditulis dengan token terpisah).
  if (path.startsWith("agent/")) {
    if (!(await agentOk(req, env))) return json({ error: "Tidak diizinkan." }, 401);
    const perm = await getSetting(env, "permission", { until: 0, roles: [] });
    const body = await req.json().catch(() => ({}));
    const role = body.role;
    if (method === "GET" && path === "agent/permission") return json(perm);
    if (method !== "POST" || !ROLES.includes(role)) return json({ error: "Role tidak valid." }, 400);
    if (perm.until <= Date.now() || !perm.roles.includes(role)) return json({ error: "Tidak ada izin belajar aktif untuk role ini." }, 403);
    const now = Date.now();
    const t = (v, n) => String(v || "").slice(0, n);
    if (path === "agent/activity") await env.DB.prepare("INSERT INTO activity (role,ts,text) VALUES (?,?,?)").bind(role, now, t(body.text, 400)).run();
    else if (path === "agent/note") await env.DB.prepare("INSERT INTO notes (role,ts,title,body) VALUES (?,?,?,?)").bind(role, now, t(body.title, 120), t(body.body, 1500)).run();
    else if (path === "agent/approval") await env.DB.prepare("INSERT INTO approvals (role,ts,text,why) VALUES (?,?,?,?)").bind(role, now, t(body.text, 200), t(body.why, 400)).run();
    else if (path === "agent/status") {
      const st = ["thinking", "browsing", "reading", "analyzing", "writing", "idle"].includes(body.state) ? body.state : "thinking";
      const tabs = (Array.isArray(body.tabs) ? body.tabs : []).slice(0, 6).map((x) => {
        let u = "";
        try { const p = new URL(String((x && x.url) || "")); if (p.protocol === "https:" || p.protocol === "http:") u = p.toString().slice(0, 500); } catch {}
        return { title: t(x && x.title, 120), url: u, active: !!(x && x.active) };
      }).filter((x) => x.url);
      await env.DB.prepare("INSERT INTO live (role,state,text,tabs,ts) VALUES (?,?,?,?,?) ON CONFLICT(role) DO UPDATE SET state=excluded.state,text=excluded.text,tabs=excluded.tabs,ts=excluded.ts")
        .bind(role, st, t(body.text, 300), JSON.stringify(tabs), now).run();
    }
    else return json({ error: "Tidak ditemukan." }, 404);
    return json({ ok: true });
  }

  if (!(await authed(req, env))) return json({ error: "Belum masuk." }, 401);

  const gm = path.match(/^gallery\/(\d+)\/svg$/);
  if (gm && method === "GET") {
    const row = await env.DB.prepare("SELECT title,svg FROM gallery WHERE id=?").bind(Number(gm[1])).first();
    const svg = row && cleanSvg(row.svg);
    if (!svg) return new Response("Tidak ditemukan.", { status: 404 });
    const name = (row.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "gambar") + ".svg";
    const h = {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "private, max-age=3600",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "x-content-type-options": "nosniff",
    };
    if (new URL(req.url).searchParams.get("dl") === "1") h["content-disposition"] = 'attachment; filename="' + name + '"';
    return new Response(svg, { headers: h });
  }

  if (path === "state" && method === "GET") return json(await state(env));

  if (path === "permission/start" && method === "POST") {
    const b = await req.json().catch(() => ({}));
    const roles = cleanRoles(b.roles);
    const mins = [10, 15, 30, 60, 120, 180, 300].includes(b.minutes) ? b.minutes : 0;
    if (!roles.length) return json({ error: "Pilih minimal satu role." }, 400);
    if (!mins) return json({ error: "Durasi tidak valid." }, 400);
    await setSetting(env, "permission", { until: Date.now() + mins * 60000, roles, minutes: mins });
    return json(await state(env));
  }
  if (path === "permission/stop" && method === "POST") {
    await setSetting(env, "permission", { until: 0, roles: [] });
    await env.DB.prepare("DELETE FROM live").run();
    return json(await state(env));
  }

  if (path === "sources" && method === "POST") {
    const b = await req.json().catch(() => ({}));
    let u;
    try { u = new URL(String(b.url || "").trim()); } catch { return json({ error: "Link tidak valid." }, 400); }
    if (u.protocol !== "https:" && u.protocol !== "http:") return json({ error: "Link harus diawali http atau https." }, 400);
    const roles = cleanRoles(b.roles);
    const title = String(b.title || "").trim().slice(0, 120) || u.host.replace(/^www\./, "");
    const id = "u-" + crypto.randomUUID().slice(0, 8);
    await env.DB.prepare("INSERT INTO sources (id,title,url,roles,kind,created_at) VALUES (?,?,?,?,?,?)")
      .bind(id, title, u.toString(), (roles.length ? roles : ROLES).join(","), "user", Date.now()).run();
    return json(await state(env));
  }
  if (path.startsWith("sources/") && method === "DELETE") {
    await env.DB.prepare("DELETE FROM sources WHERE id=?").bind(decodeURIComponent(path.slice(8))).run();
    return json(await state(env));
  }

  const m = path.match(/^approvals\/(\d+)\/(approve|decline)$/);
  if (m && method === "POST") {
    await env.DB.prepare("UPDATE approvals SET status=? WHERE id=? AND status='pending'")
      .bind(m[2] === "approve" ? "approved" : "declined", Number(m[1])).run();
    return json(await state(env));
  }
  return json({ error: "Tidak ditemukan." }, 404);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(req, env, url.pathname.slice(5));
      if (url.pathname === "/login") {
        if (await authed(req, env)) return Response.redirect(url.origin + "/", 302);
        return html(LOGIN);
      }
      if (url.pathname === "/robots.txt") return new Response("User-agent: *\nDisallow: /\n");
      if (url.pathname === "/") {
        if (!(await authed(req, env))) return Response.redirect(url.origin + "/login", 302);
        return html(INDEX);
      }
      return new Response("Tidak ditemukan.", { status: 404 });
    } catch (e) {
      return json({ error: "Terjadi kesalahan server." }, 500);
    }
  },
};
