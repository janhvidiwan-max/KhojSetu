import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import PublicPageLayout from '../components/layout/PublicPageLayout';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <PublicPageLayout>
      <article className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 text-xs text-slate-700 leading-relaxed">
        <header className="border-b border-slate-100 pb-5 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-indigo-700 font-bold bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> ReturnHome Privacy Policy
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Privacy Policy &amp; Biometric Photo Consent</h1>
          <p className="text-slate-500">Effective Date: December 11, 2026 • Policy Version 2026.1</p>
        </header>

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">1. Independent Non-Government Operator</h2>
          <p>
            ReturnHome is operated independently by the ReturnHome Engineering Team and is <strong>not</strong> a government body, police agency, or public surveillance authority. Any information submitted is processed within your active application instance (browser local storage and/or configured self-hosted backend) and is not automatically transmitted to government police databases.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">2. Information We Collect</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Missing Person Case Data:</strong> Name, approximate age, physical description, last-seen date/time/location, and case notes entered by authorized reporters or coordinators.</li>
            <li><strong>Reference Photographs &amp; Embeddings:</strong> Photos uploaded only after explicit consent is recorded, used solely to compute facial-feature comparison vectors for candidate lead generation.</li>
            <li><strong>Account &amp; Audit Logs:</strong> User name, email, role context, timestamps, and verification rationale logs so every human review decision remains accountable.</li>
            <li><strong>Reporter Contact Details:</strong> Contact name and phone number provided in public submissions for follow-up.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">3. Explicit Consent for Photo Uploads</h2>
          <p>
            ReturnHome requires explicit consent before any photograph can be uploaded or processed into facial embeddings. Submitters must confirm their lawful authority or relationship (such as Legal Guardian, Parent, Next of Kin, or Authorized Case Coordinator) and consent timestamp/scope are stored with the case record. Photos lacking consent are rejected by both the user interface and API validation layers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">4. How Face Matching Data Is Used</h2>
          <p>
            Facial embeddings are used exclusively to surface candidate visual similarity leads within active missing-person investigations. Outputs are strictly labeled as unverified leads requiring human review, never automated identifications, and are never sold, used for advertising, or repurposed for commercial profiling.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-extrabold text-slate-900">5. Retention, Deletion &amp; Withdrawing Consent</h2>
          <p>
            Cases and their associated reference photos, candidate leads, and access permissions can be permanently deleted directly from the Case Directory or Case Details view at any time. Unmatched video frames are governed by the configured retention window in System Settings (default 90 days). To request assistance with consent withdrawal or data deletion, contact{' '}
            <a href="mailto:privacy@returnhome-project.org" className="text-indigo-700 font-bold underline">
              privacy@returnhome-project.org
            </a>{' '}
            or visit our{' '}
            <Link to="/contact" className="text-indigo-700 font-bold underline">
              Contact Support
            </Link>{' '}
            page.
          </p>
        </section>
      </article>
    </PublicPageLayout>
  );
};

export default PrivacyPolicyPage;
