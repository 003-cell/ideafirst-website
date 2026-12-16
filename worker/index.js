// 아이디어퍼스트 리드 수신 Worker
// /api/lead 로 들어온 동의된 상담 신청을 Cloudflare D1(leads 테이블)에 저장한다.
// 그 외 모든 경로는 정적 자산(dist/)으로 넘긴다.
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

const clip = (v, n = 500) => (v == null ? null : String(v).slice(0, n));
const toInt = (v) => {
  const x = parseInt(v, 10);
  return Number.isFinite(x) ? x : null;
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/lead") {
      if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
      let d;
      try { d = await request.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }

      // 최소 검증: 필수 항목이 비면 저장하지 않음
      if (!d || !d.hospital || !d.name || !d.phone) return json({ ok: false, error: "missing" }, 400);

      const ip = request.headers.get("CF-Connecting-IP") || null;
      try {
        await env.DB.prepare(
          `INSERT INTO leads
           (hospital, dept, name, phone, email, marketing, diag_total, diag_stage, brand, patient, growth, platform, weak, rec, source, ua, ip)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
        ).bind(
          clip(d.hospital, 120), clip(d.dept, 60), clip(d.name, 60), clip(d.phone, 40), clip(d.email, 120),
          d.marketing ? 1 : 0,
          toInt(d.total), clip(d.stage, 40),
          toInt(d.brand), toInt(d.patient), toInt(d.growth), toInt(d.platform),
          clip(d.weak, 40), clip(d.rec, 120), clip(d.source, 300), clip(d.ua, 400), ip
        ).run();
        return json({ ok: true });
      } catch (e) {
        return json({ ok: false, error: "db", detail: String(e).slice(0, 200) }, 500);
      }
    }

    // 그 외: 정적 자산
    return env.ASSETS.fetch(request);
  },
};
