import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createCase, updateCase } = require('../dist/controllers/caseController.js');
const { getMatches, reviewMatch } = require('../dist/controllers/matchController.js');
const { analyzeVideo } = require('../dist/controllers/videoController.js');
const { renderCaseShareHtml } = require('../dist/controllers/shareController.js');
const { memoryStore } = require('../dist/store/memoryStore.js');

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
  return res;
}

test('createCase rejects photo uploads without explicit photoConsent.granted === true', async () => {
  const req = {
    body: {
      name: 'Test Subject',
      age: 22,
      gender: 'Female',
      lastSeenDate: '2026-12-01',
      lastSeenLocation: 'Central Station',
      photos: ['data:image/png;base64,abc']
    },
    user: { id: 'usr-1', name: 'Tester', role: 'Investigator' },
    ip: '127.0.0.1'
  };
  const res = createMockRes();
  await createCase(req, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /consent/i);
});

test('createCase accepts photo uploads when explicit consent is granted and logs consent', async () => {
  const initialCount = memoryStore.cases.length;
  const req = {
    body: {
      name: 'Consented Subject',
      age: 19,
      gender: 'Male',
      lastSeenDate: '2026-12-02',
      lastSeenLocation: 'Metro Gate 1',
      photos: ['https://example.com/photo.jpg'],
      photoConsent: {
        granted: true,
        consentedByRole: 'Legal Guardian / Next of Kin'
      }
    },
    user: { id: 'usr-1', name: 'Inspector Tester', role: 'Investigator' },
    ip: '127.0.0.1'
  };
  const res = createMockRes();
  await createCase(req, res);

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.case.photoConsent.granted, true);
  assert.equal(res.body.case.photoConsent.consentedByRole, 'Legal Guardian / Next of Kin');
  assert.equal(memoryStore.cases.length, initialCount + 1);

  // Clean up inserted test record
  memoryStore.cases.shift();
});

test('updateCase blocks adding photos when case lacks prior photo consent', async () => {
  const noPhotoCase = {
    caseId: 'MP-TEST-NOCONSENT',
    name: 'No Consent Yet',
    age: 30,
    gender: 'Male',
    lastSeenDate: '2026-12-01',
    lastSeenLocation: 'Bus Terminal',
    status: 'Active',
    photos: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  memoryStore.cases.unshift(noPhotoCase);

  try {
    const req = {
      params: { id: 'MP-TEST-NOCONSENT' },
      body: { photos: ['https://example.com/new.jpg'] },
      user: { id: 'usr-1', name: 'Tester', role: 'Investigator' },
      ip: '127.0.0.1'
    };
    const res = createMockRes();
    await updateCase(req, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.body.message, /consent/i);
  } finally {
    memoryStore.cases.shift();
  }
});

test('getMatches and analyzeVideo always mark matches as investigation leads, never identifications', async () => {
  const resMatches = createMockRes();
  await getMatches({ query: {} }, resMatches);
  assert.equal(resMatches.statusCode, 200);
  assert.equal(resMatches.body.isIdentification, false);
  assert.equal(resMatches.body.resultType, 'INVESTIGATION_LEAD');
  for (const m of resMatches.body.matches) {
    assert.equal(m.isIdentification, false);
    assert.equal(m.resultType, 'INVESTIGATION_LEAD');
    assert.equal(m.requiresHumanReview, true);
  }

  const initialMatchCount = memoryStore.matches.length;
  const resVideo = createMockRes();
  await analyzeVideo(
    {
      body: { caseId: 'MP-2026-0001', cameraId: 'CAM-01', videoName: 'gate3.mp4' },
      user: { id: 'usr-1', name: 'Tester', role: 'Investigator' },
      ip: '127.0.0.1'
    },
    resVideo
  );
  assert.equal(resVideo.statusCode, 200);
  assert.equal(resVideo.body.isIdentification, false);
  assert.equal(resVideo.body.resultType, 'INVESTIGATION_LEAD');
  assert.equal(resVideo.body.requiresHumanReview, true);
  assert.equal(resVideo.body.potentialMatches[0].isIdentification, false);

  // Restore match count
  if (memoryStore.matches.length > initialMatchCount) {
    memoryStore.matches.shift();
  }
});

test('reviewMatch enforces non-empty notes, humanAcknowledged for acceptance, and never marks case Found', async () => {
  const match = memoryStore.matches.find((m) => m.matchId === 'MATCH-2026-001');
  const targetCase = memoryStore.cases.find((c) => c.caseId === match.caseId);
  const origStatus = match.status;
  const origCaseStatus = targetCase.status;

  try {
    // 1. Missing notes rejected
    const resBlank = createMockRes();
    await reviewMatch(
      {
        params: { id: 'MATCH-2026-001' },
        body: { status: 'Rejected', notes: '   ' },
        user: { id: 'usr-1', name: 'Inspector', role: 'Investigator' },
        ip: '127.0.0.1'
      },
      resBlank
    );
    assert.equal(resBlank.statusCode, 400);
    assert.match(resBlank.body.message, /notes/i);

    // 2. Accepting lead without humanAcknowledged rejected
    const resNoAck = createMockRes();
    await reviewMatch(
      {
        params: { id: 'MATCH-2026-001' },
        body: { status: 'Accepted Lead', notes: 'Looks similar in jacket', humanAcknowledged: false },
        user: { id: 'usr-1', name: 'Inspector', role: 'Investigator' },
        ip: '127.0.0.1'
      },
      resNoAck
    );
    assert.equal(resNoAck.statusCode, 400);
    assert.match(resNoAck.body.message, /acknowledgement/i);

    // 3. Valid acceptance records lead only, keeps case away from 'Found'
    const resOk = createMockRes();
    await reviewMatch(
      {
        params: { id: 'MATCH-2026-001' },
        body: {
          status: 'Accepted Lead',
          notes: 'Matches height, jacket, and scar; dispatching patrol to verify.',
          humanAcknowledged: true
        },
        user: { id: 'usr-1', name: 'Inspector', role: 'Investigator' },
        ip: '127.0.0.1'
      },
      resOk
    );
    assert.equal(resOk.statusCode, 200);
    assert.equal(resOk.body.match.isIdentification, false);
    assert.equal(resOk.body.match.humanAcknowledged, true);
    assert.notEqual(targetCase.status, 'Found');
  } finally {
    match.status = origStatus;
    targetCase.status = origCaseStatus;
  }
});

test('renderCaseShareHtml renders og:title, og:image with case photo, Twitter tags, and escapes untrusted input', () => {
  const htmlKnown = renderCaseShareHtml({
    caseId: 'MP-2026-0001',
    origin: 'https://returnhome.example'
  });
  assert.match(htmlKnown, /<meta property="og:title" content="Missing Person Alert: Aarav Sharma \(Age 12\) — Case MP-2026-0001 \| ReturnHome"/);
  assert.match(htmlKnown, /<meta property="og:image" content="https:\/\/images\.unsplash\.com\/photo-1543610892-0b1f7e6d8ac1/);
  assert.match(htmlKnown, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(htmlKnown, /not affiliated with police or government/i);
  assert.match(htmlKnown, /tel:112/);
  assert.match(htmlKnown, /tel:1098/);
  assert.match(htmlKnown, /https:\/\/digitalpolice\.gov\.in/);
  assert.match(htmlKnown, /NOT a substitute for filing an official police report/i);

  const htmlCustom = renderCaseShareHtml({
    caseId: 'MP-2026-CUSTOM',
    name: '<script>alert(1)</script>Riya',
    age: 9,
    location: 'Jaipur Junction',
    photo: 'javascript:alert(1)',
    origin: 'https://returnhome.example'
  });
  assert.ok(!htmlCustom.includes('<script>alert(1)</script>'));
  assert.match(htmlCustom, /&lt;script&gt;alert\(1\)&lt;\/script&gt;Riya/);
  assert.match(htmlCustom, /<meta property="og:image" content="https:\/\/returnhome\.example\/og-card\.png"/);
});

test('pre-rendered frontend/dist HTML pages contain full readable content and SEO tags without JavaScript', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');

  const testsDir = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.resolve(testsDir, '../../frontend/dist');

  assert.ok(fs.existsSync(path.join(distDir, 'app.html')), 'app.html SPA fallback shell must exist');
  assert.ok(fs.existsSync(path.join(distDir, 'manifest.json')), 'manifest.json must exist');
  assert.ok(fs.existsSync(path.join(distDir, 'sitemap.xml')), 'sitemap.xml must exist');
  assert.ok(fs.existsSync(path.join(distDir, 'robots.txt')), 'robots.txt must exist');

  const manifestJson = JSON.parse(fs.readFileSync(path.join(distDir, 'manifest.json'), 'utf-8'));
  assert.equal(manifestJson.short_name, 'ReturnHome');
  assert.match(manifestJson.name, /^ReturnHome/);

  const checks = [
    { file: 'index.html', heading: 'Return<span', keyword: 'not affiliated' },
    { file: 'about.html', heading: 'About ReturnHome', keyword: 'Police &amp; Government Affiliation Statement' },
    { file: 'privacy.html', heading: 'Privacy Policy &amp; Biometric Photo Consent', keyword: 'Consent' },
    { file: 'terms.html', heading: 'Terms of Service &amp; Acceptable Use', keyword: 'Candidate Leads Only' },
    { file: 'contact.html', heading: 'Contact ReturnHome', keyword: 'support@returnhome-project.org' },
    { file: 'public-report.html', heading: 'ReturnHome Public Missing Person Report Portal', keyword: 'consent' },
    { file: 'login.html', heading: 'ReturnHome Portal Sign In', keyword: 'Email' },
    { file: 'register.html', heading: 'Register Investigator Account', keyword: 'Official Email' }
  ];

  for (const item of checks) {
    const filePath = path.join(distDir, item.file);
    assert.ok(fs.existsSync(filePath), `Missing pre-rendered file: ${item.file}`);
    const html = fs.readFileSync(filePath, 'utf-8');
    assert.ok(!html.includes('<div id="root"></div>'), `${item.file} should not have an empty #root`);
    assert.ok(html.includes(item.heading), `${item.file} missing pre-rendered heading: ${item.heading}`);
    assert.ok(
      html.toLowerCase().includes(item.keyword.toLowerCase()),
      `${item.file} missing expected content: ${item.keyword}`
    );
    assert.ok(html.includes('tel:112'), `${item.file} missing urgent Call 112 link`);
    assert.ok(html.includes('tel:1098'), `${item.file} missing urgent Call 1098 link`);
    assert.ok(html.includes('https://digitalpolice.gov.in'), `${item.file} missing official police portal link`);
    assert.match(html, /not a substitute/i);
    assert.match(html, /<link rel="canonical" href="[^"]+"/);
    assert.match(html, /<meta property="og:title" content="[^"]+"/);
    assert.match(html, /<meta property="og:image" content="[^"]+"/);
  }
});

test('protect rejects missing/invalid tokens and unapproved users instead of falling back to Admin', async () => {
  const { protect, requireApprovedPersonnel } = require('../dist/middleware/authMiddleware.js');

  // 1. Missing Authorization header -> 401
  const resMissing = createMockRes();
  let nextCalled = false;
  protect({ headers: {} }, resMissing, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(resMissing.statusCode, 401);

  // 2. Invalid token -> 401
  const resInvalid = createMockRes();
  protect({ headers: { authorization: 'Bearer invalid.jwt.token' } }, resInvalid, () => { nextCalled = true; });
  assert.equal(nextCalled, false);
  assert.equal(resInvalid.statusCode, 401);

  // 3. Pending / Viewer account blocked from sensitive records -> 403
  const resPending = createMockRes();
  requireApprovedPersonnel(
    { user: { id: 'u-p', role: 'Investigator', approvalStatus: 'Pending', status: 'Pending Approval' } },
    resPending,
    () => { nextCalled = true; }
  );
  assert.equal(nextCalled, false);
  assert.equal(resPending.statusCode, 403);
});

test('public submission, case redaction, and share previews never disclose phones, home addresses, or live coords', async () => {
  const { submitPublicReport, trackPublicReportStatus, getCaseById } = require('../dist/controllers/caseController.js');
  const { sanitizePublicLocation } = require('../dist/utils/privacy.js');

  const safeLoc = sanitizePublicLocation('House 12B, Sector 4 +91 9876543210, Jaipur');
  assert.ok(!safeLoc.includes('9876543210'));
  assert.ok(!safeLoc.includes('House 12B'));
  assert.ok(safeLoc.includes('Jaipur'));

  const resSub = createMockRes();
  await submitPublicReport(
    {
      body: {
        personName: 'Test Citizen Case',
        age: 19,
        lastLocation: 'House 42, Rohini Sector 7, Delhi',
        contactName: 'Family Member',
        contactPhone: '+91-9999988888',
        photos: []
      },
      ip: '127.0.0.1'
    },
    resSub
  );
  assert.equal(resSub.statusCode, 201);
  assert.equal(resSub.body.verificationStatus, 'Pending Verification');
  assert.equal(resSub.body.contactPhone, undefined);

  const resTrack = createMockRes();
  await trackPublicReportStatus({ params: { code: resSub.body.trackingCode } }, resTrack);
  assert.equal(resTrack.statusCode, 200);
  const serializedTrack = JSON.stringify(resTrack.body);
  assert.ok(!serializedTrack.includes('9999988888'));
  assert.ok(!serializedTrack.includes('House 42'));

  // Unapproved / unassigned investigator blocked from reading full sensitive case PII
  const resDenied = createMockRes();
  await getCaseById(
    {
      params: { id: 'MP-2026-0002' },
      user: { id: 'usr-viewer-1', name: 'Sunita Sharma', email: 'sunita@ngo.org', role: 'Viewer', approvalStatus: 'Pending' }
    },
    resDenied
  );
  assert.equal(resDenied.statusCode, 403);
});

test('verifyCaseReport, verifySighting, and markFoundAndRemoveProfile enforce review and scrub PII once found', async () => {
  const { createCase, verifyCaseReport, markFoundAndRemoveProfile, getCaseById } = require('../dist/controllers/caseController.js');
  const { submitSighting, verifySighting } = require('../dist/controllers/matchController.js');

  const reviewer = { id: 'usr-admin-1', name: 'Inspector Vikram Singh', email: 'vikram@test', role: 'Admin', approvalStatus: 'Approved', status: 'Active' };
  const resCreate = createMockRes();
  await createCase(
    {
      body: {
        name: 'Temp Verification Case',
        age: 15,
        gender: 'Female',
        lastSeenDate: '2026-09-10',
        lastSeenLocation: 'Pune Station Area',
        contactNumber: '+91-9811122233',
        photos: []
      },
      user: reviewer,
      ip: '127.0.0.1'
    },
    resCreate
  );
  assert.equal(resCreate.statusCode, 201);
  const caseId = resCreate.body.case.caseId;
  assert.equal(resCreate.body.case.verificationStatus, 'Pending Verification');

  // Verify case report
  const resVerify = createMockRes();
  await verifyCaseReport({ params: { id: caseId }, body: { verificationStatus: 'Verified', notes: 'Confirmed with reporter' }, user: reviewer, ip: '127.0.0.1' }, resVerify);
  assert.equal(resVerify.statusCode, 200);
  assert.equal(resVerify.body.case.verificationStatus, 'Verified');

  // Sighting defaults to Pending Verification until verified
  const resSight = createMockRes();
  await submitSighting({ body: { caseId, reportedArea: 'Street 9, Shivajinagar, Pune', description: 'Seen near bus stop' }, user: reviewer }, resSight);
  assert.equal(resSight.statusCode, 201);
  assert.equal(resSight.body.sighting.verificationStatus, 'Pending Verification');

  const resSightVer = createMockRes();
  await verifySighting({ params: { id: resSight.body.sighting.sightingId }, body: { verificationStatus: 'Verified' }, user: reviewer }, resSightVer);
  assert.equal(resSightVer.statusCode, 200);
  assert.equal(resSightVer.body.sighting.verificationStatus, 'Verified');

  // Mark found & remove profile
  const resFound = createMockRes();
  await markFoundAndRemoveProfile({ params: { id: caseId }, user: reviewer, ip: '127.0.0.1' }, resFound);
  assert.equal(resFound.statusCode, 200);
  assert.equal(resFound.body.profileRemoved, true);

  // Confirm profile & PII are gone
  const resAfter = createMockRes();
  await getCaseById({ params: { id: caseId }, user: reviewer }, resAfter);
  assert.equal(resAfter.statusCode, 200);
  assert.equal(resAfter.body.case.profileRemoved, true);
  assert.equal(resAfter.body.case.photos.length, 0);
  assert.equal(resAfter.body.case.contactNumber, undefined);

  // Share preview reflects removal without PII
  const closedHtml = renderCaseShareHtml({ caseId, origin: 'https://returnhome.example' });
  assert.match(closedHtml, /Person Found &amp; Profile Removed/);
  assert.ok(!closedHtml.includes('Temp Verification Case'));
});

test('createCase and updateCase resolve real coordinates from lastSeenLocation instead of defaulting to Delhi', async () => {
  const { createCase, updateCase } = require('../dist/controllers/caseController.js');
  const reviewer = { id: 'usr-admin-1', name: 'Inspector Vikram Singh', email: 'vikram@test', role: 'Admin', approvalStatus: 'Approved', status: 'Active' };

  const resRaipur = createMockRes();
  await createCase(
    {
      body: {
        name: 'srk',
        age: 26,
        gender: 'Male',
        lastSeenDate: '2026-09-10',
        lastSeenLocation: 'raipur railway sation',
        photos: []
      },
      user: reviewer,
      ip: '127.0.0.1'
    },
    resRaipur
  );
  assert.equal(resRaipur.statusCode, 201);
  assert.ok(Math.abs(resRaipur.body.case.latitude - 21.2569) < 0.05);
  assert.ok(Math.abs(resRaipur.body.case.longitude - 81.6296) < 0.05);

  const resUpdated = createMockRes();
  await updateCase(
    {
      params: { id: resRaipur.body.case.caseId },
      body: { lastSeenLocation: 'Pune Junction' },
      user: reviewer,
      ip: '127.0.0.1'
    },
    resUpdated
  );
  assert.equal(resUpdated.statusCode, 200);
  assert.ok(Math.abs(resUpdated.body.case.latitude - 18.5204) < 0.05);
  assert.ok(Math.abs(resUpdated.body.case.longitude - 73.8567) < 0.05);

  // Restore clean memoryStore after test
  const idx = memoryStore.cases.findIndex((c) => c.caseId === resRaipur.body.case.caseId);
  if (idx !== -1) memoryStore.cases.splice(idx, 1);
});




