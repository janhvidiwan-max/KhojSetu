// Vercel Serverless Function for dynamic OpenGraph/Twitter social previews on shared cases
const SEED_CASES = {
  'MP-2026-0001': {
    name: 'Aarav Sharma',
    age: 12,
    lastSeenDate: '2026-09-06',
    lastSeenLocation: 'New Delhi Railway Station - Platform 4 Concourse',
    photo: 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80'
  },
  'MP-2026-0002': {
    name: 'Priya Verma',
    age: 24,
    lastSeenDate: '2026-09-05',
    lastSeenLocation: 'Kashmere Gate ISBT Bus Terminal - North Gate',
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80'
  },
  'MP-2026-0003': {
    name: 'Rajesh Kumar',
    age: 68,
    lastSeenDate: '2026-09-04',
    lastSeenLocation: 'Chandni Chowk Market Entrance, Old Delhi',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80'
  },
  'MP-2026-0004': {
    name: 'Ananya Roy',
    age: 16,
    lastSeenDate: '2026-09-03',
    lastSeenLocation: 'Rajiv Chowk Metro Station - Gate 2 Exit',
    photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80'
  }
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizePublicLocation(rawLocation) {
  if (typeof rawLocation !== 'string' || !rawLocation.trim()) {
    return 'General region (exact address & live location hidden)';
  }
  let cleaned = rawLocation
    .replace(/\+?\d[\d\s\-()]{6,}\d/g, '[redacted]')
    .replace(/-?\d{1,3}\.\d+\s*°?\s*[NSns]?,?\s*-?\d{1,3}\.\d+\s*°?\s*[EWew]?/g, '')
    .replace(/\b(house|flat|apt|apartment|floor|room|plot|door|street|st\.|lane|gali|sector|block|gate|platform|pin|pincode)\s*[#:\-]?\s*[a-z0-9\-]+/gi, '')
    .replace(/\b\d{4,6}\b/g, '')
    .replace(/\s*[-–,]+\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  const parts = cleaned.split(/[-–,]/).map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) cleaned = parts[parts.length - 1];
  if (!cleaned || cleaned.length < 3 || cleaned === '[redacted]') {
    return 'General region (exact address & live location hidden)';
  }
  return `${cleaned} (General Area — exact address & live location hidden)`;
}

module.exports = function handler(req, res) {
  const caseId = String(req.query.id || 'MP-2026-0001').slice(0, 40);
  const seeded = SEED_CASES[caseId.toUpperCase()];
  const configuredSiteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VITE_SITE_URL ||
    process.env.SITE_URL ||
    ''
  ).trim().replace(/\/+$/, '');
  const reqHost = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const origin = reqHost ? `${proto}://${reqHost}` : (configuredSiteUrl || 'http://localhost:5173');

  const personName = seeded?.name || (typeof req.query.name === 'string' ? req.query.name.slice(0, 80) : 'Missing Person Case');
  const personAge = seeded?.age || (typeof req.query.age === 'string' ? req.query.age.slice(0, 8) : '');
  const ageSuffix = personAge ? ` (Age ${personAge})` : '';
  const rawLocation = seeded?.lastSeenLocation || (typeof req.query.loc === 'string' ? req.query.loc.slice(0, 140) : '');
  const location = sanitizePublicLocation(rawLocation);
  const rawPhoto = seeded?.photo || (typeof req.query.photo === 'string' ? req.query.photo : '');
  const imageUrl = /^https?:\/\//i.test(rawPhoto.trim()) ? rawPhoto.trim() : `${origin}/og-card.png`;

  const title = `Missing Person Alert: ${personName}${ageSuffix} — Case ${caseId} | ReturnHome`;
  const description = `General area: ${location}. Phone numbers, home addresses, and live locations are hidden. Independent platform (not affiliated with police/government).`;
  const shareUrl = `${origin}/share/cases/${encodeURIComponent(caseId)}`;
  const appCaseUrl = `${origin}/cases/${encodeURIComponent(caseId)}`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="canonical" href="${escapeHtml(shareUrl)}" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:site_name" content="ReturnHome" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:url" content="${escapeHtml(shareUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
  </head>
  <body style="font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;">
    <section style="max-width:540px;margin:0 auto 14px;background:#b91c1c;color:#fff;border-radius:12px;padding:12px 16px;font-size:12px;line-height:1.5;">
      <strong>URGENT: Report to the police immediately.</strong> If someone is missing, call 112 (or 1098 for a child) and report on the official police portal or nearest police station right away. ReturnHome is NOT a substitute for filing an official police report.
      <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:8px;">
        <a href="tel:112" style="display:inline-block;background:#fff;color:#b91c1c;text-decoration:none;font-weight:800;padding:6px 12px;border-radius:8px;">Call 112 (Emergency)</a>
        <a href="tel:1098" style="display:inline-block;background:#fde047;color:#0f172a;text-decoration:none;font-weight:800;padding:6px 12px;border-radius:8px;">Call 1098 (Childline)</a>
        <a href="https://digitalpolice.gov.in" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:#0f172a;color:#fff;text-decoration:none;font-weight:800;padding:6px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.3);">Official Police Portal</a>
      </div>
    </section>
    <main style="max-width:540px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:16px;overflow:hidden;">
      <img src="${escapeHtml(imageUrl)}" alt="${escapeHtml(personName)}" style="width:100%;max-height:360px;object-fit:cover;display:block;" />
      <div style="padding:20px;">
        <p style="font-size:12px;font-weight:700;color:#4338ca;margin:0 0 8px;">Case ${escapeHtml(caseId)} • ReturnHome</p>
        <h1 style="font-size:20px;margin:0 0 8px;">${escapeHtml(personName)}${escapeHtml(ageSuffix)}</h1>
        <p style="font-size:13px;color:#475569;margin:0 0 8px;">General Area: ${escapeHtml(location)}</p>
        <p style="font-size:11px;color:#64748b;margin:0 0 12px;">Privacy protection: Phone numbers, home addresses, and live locations are hidden publicly and restricted to approved users.</p>
        <p style="font-size:12px;background:#fffbeb;border:1px solid #fde68a;color:#78350f;padding:10px;border-radius:8px;">ReturnHome is an independent platform (not affiliated with police or government). Any sighting or AI match is an unverified lead only.</p>
        <a href="${escapeHtml(appCaseUrl)}" style="display:inline-block;margin-top:12px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:700;font-size:13px;padding:10px 16px;border-radius:10px;">Open Case in ReturnHome</a>
      </div>
    </main>
  </body>
</html>`);
}
