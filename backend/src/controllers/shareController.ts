import { Request, Response } from 'express';
import { memoryStore } from '../store/memoryStore';
import { sanitizePublicLocation } from '../utils/privacy';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeImageUrl(rawUrl: unknown, origin: string): string {
  if (typeof rawUrl === 'string' && /^https?:\/\//i.test(rawUrl.trim())) {
    return rawUrl.trim();
  }
  return `${origin}/og-card.png`;
}

export function renderCaseShareHtml(params: {
  caseId: string;
  name?: string;
  age?: string | number;
  location?: string;
  lastSeenDate?: string;
  photo?: string;
  origin: string;
}): string {
  const { caseId, origin } = params;

  const removed = (memoryStore.removedProfiles || []).find(
    (r: any) => r.caseId?.toLowerCase() === caseId.toLowerCase()
  );
  if (removed) {
    const title = `Case ${caseId} Closed — Person Found & Profile Removed | ReturnHome`;
    const description = 'This missing-person profile has been removed after the person was reported found.';
    const imageUrl = `${origin}/og-card.png`;
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:site_name" content="ReturnHome" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
  </head>
  <body style="font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;">
    <main style="max-width:540px;margin:20px auto;background:#fff;border:1px solid #cbd5e1;border-radius:16px;padding:24px;">
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(description)}</p>
    </main>
  </body>
</html>`;
  }

  const matched = memoryStore.cases.find(
    (c) => c.caseId.toLowerCase() === caseId.toLowerCase()
  );

  const personName = matched?.name || params.name || 'Missing Person Case';
  const personAge = matched?.age ?? params.age;
  const ageSuffix = personAge ? ` (Age ${personAge})` : '';
  const rawLocation = matched?.lastSeenLocation || params.location || '';
  const safeArea = sanitizePublicLocation(rawLocation);
  const lastSeenDate = matched?.lastSeenDate || params.lastSeenDate || '';
  const rawPhoto = matched?.photos?.[0] || params.photo;
  const imageUrl = safeImageUrl(rawPhoto, origin);

  const title = `Missing Person Alert: ${personName}${ageSuffix} — Case ${caseId} | ReturnHome`;
  const description = `General area: ${safeArea}${lastSeenDate ? ` (${lastSeenDate})` : ''}. Phone numbers, home addresses, and live locations are hidden. Independent missing-person support platform (not affiliated with police/government).`;
  const canonicalUrl = `${origin}/share/cases/${encodeURIComponent(caseId)}`;
  const appCaseUrl = `${origin}/cases/${encodeURIComponent(caseId)}`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta property="og:site_name" content="ReturnHome" />
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(imageUrl)}" />
    <meta property="og:image:alt" content="${escapeHtml(personName)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(imageUrl)}" />
    <style>
      body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; padding: 24px; }
      .urgent { max-width: 560px; margin: 0 auto 14px; background: #b91c1c; color: #fff; border-radius: 12px; padding: 12px 16px; font-size: 12px; line-height: 1.5; }
      .urgent-links { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 8px; }
      .urgent-btn { display: inline-block; background: #fff; color: #b91c1c; text-decoration: none; font-weight: 800; padding: 6px 12px; border-radius: 8px; }
      .urgent-btn.child { background: #fde047; color: #0f172a; }
      .urgent-btn.portal { background: #0f172a; color: #fff; border: 1px solid rgba(255,255,255,.35); }
      .card { max-width: 560px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(15,23,42,.08); }
      .img { width: 100%; max-height: 360px; object-fit: cover; display: block; background: #0f172a; }
      .body { padding: 20px; }
      .badge { display: inline-block; font-size: 11px; font-weight: 700; color: #4338ca; background: #eef2ff; padding: 4px 10px; border-radius: 999px; }
      h1 { font-size: 20px; margin: 12px 0 6px; }
      p { font-size: 13px; color: #475569; line-height: 1.5; margin: 6px 0; }
      .note { background: #fffbeb; border: 1px solid #fde68a; color: #78350f; border-radius: 10px; padding: 10px 12px; font-size: 12px; margin-top: 12px; }
      .btn { display: inline-block; margin-top: 16px; background: #4f46e5; color: #fff; text-decoration: none; font-weight: 700; font-size: 13px; padding: 10px 16px; border-radius: 10px; }
    </style>
  </head>
  <body>
    <section class="urgent" aria-label="Urgent Emergency Help">
      <strong>URGENT: Report to the police immediately.</strong> If someone is missing, call 112 (or 1098 for a child) and report on the official police portal or nearest police station right away. ReturnHome is NOT a substitute for filing an official police report.
      <div class="urgent-links">
        <a class="urgent-btn" href="tel:112">Call 112 (Emergency)</a>
        <a class="urgent-btn child" href="tel:1098">Call 1098 (Childline)</a>
        <a class="urgent-btn portal" href="https://digitalpolice.gov.in" target="_blank" rel="noopener noreferrer">Official Police Portal</a>
      </div>
    </section>
    <main class="card">
      <img class="img" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(personName)}" />
      <div class="body">
        <span class="badge">Case ${escapeHtml(caseId)} • ReturnHome</span>
        <h1>${escapeHtml(personName)}${escapeHtml(ageSuffix)}</h1>
        <p><strong>General Area:</strong> ${escapeHtml(safeArea)}</p>
        ${lastSeenDate ? `<p><strong>Last Seen Date:</strong> ${escapeHtml(lastSeenDate)}</p>` : ''}
        <p style="font-size:11px;color:#64748b;">Privacy protection: Phone numbers, home addresses, and live locations are never shown publicly.</p>
        <div class="note">
          <strong>Important:</strong> ReturnHome is an independent software platform (not affiliated with police or government). Any sighting or AI match is an unverified lead only. Contact local police (112) in emergencies.
        </div>
        <a class="btn" href="${escapeHtml(appCaseUrl)}">Open Case in ReturnHome</a>
      </div>
    </main>
  </body>
</html>`;
}

export const getCaseSharePage = (req: Request, res: Response) => {
  const { id } = req.params;
  const host = req.get('host') || 'localhost:5000';
  const proto = req.protocol || 'https';
  const origin = `${proto}://${host}`;

  const html = renderCaseShareHtml({
    caseId: id,
    name: typeof req.query.name === 'string' ? req.query.name.slice(0, 80) : undefined,
    age: typeof req.query.age === 'string' ? req.query.age.slice(0, 8) : undefined,
    location: typeof req.query.loc === 'string' ? req.query.loc.slice(0, 140) : undefined,
    photo: typeof req.query.photo === 'string' ? req.query.photo.slice(0, 500) : undefined,
    origin
  });

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(html);
};
