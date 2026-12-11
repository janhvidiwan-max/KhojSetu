import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldAlert, Eye, Lock, Scale, ArrowRight, Building2 } from 'lucide-react';
import PublicPageLayout from '../components/layout/PublicPageLayout';

export const AboutPage: React.FC = () => {
  const principles = [
    {
      title: 'Leads Only — Never Automated Identification',
      desc: 'Every face-similarity output is strictly treated as an unconfirmed investigative lead. Side-by-side human inspection and independent field corroboration are mandatory before any action.',
      icon: Eye
    },
    {
      title: 'Consent-First Photo Handling',
      desc: 'Reference photographs may only be uploaded after the submitter explicitly confirms lawful authority or consent as a legal guardian, next of kin, or authorized representative.',
      icon: Lock
    },
    {
      title: 'Transparent Error-Rate Testing',
      desc: 'We benchmark false match rates, false discovery rates, and miss rates across lighting, blur, and lookalike conditions so investigators understand uncertainty rather than trusting raw percentages blindly.',
      icon: Scale
    }
  ];

  return (
    <PublicPageLayout>
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-8">
        <div className="space-y-3 border-b border-slate-100 pb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <HeartHandshake className="w-3.5 h-3.5" /> About ReturnHome
          </div>
          <h1 className="text-3xl font-black text-slate-900">
            Responsible Investigation Support — From Missing to Found
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
            ReturnHome is an assistive missing-person case organization and visual lead-triage software platform. It is built to help case coordinators, search organizations, and families organize missing-person records, process video evidence into deduplicated tracks, and review candidate leads safely under human oversight.
          </p>
        </div>

        {/* Clear Affiliation Disclosure */}
        <section className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
          <h2 className="text-base font-extrabold text-amber-950 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-amber-700" /> Police &amp; Government Affiliation Statement
          </h2>
          <p className="text-xs text-amber-900 leading-relaxed">
            <strong>ReturnHome is an independent software project and is NOT affiliated with, endorsed by, funded by, or operated by any police department, central or state government, or statutory law enforcement agency.</strong>
          </p>
          <p className="text-xs text-amber-900 leading-relaxed">
            Sample agency names, officer personas, and placeholder <code className="font-mono">.gov.in</code> addresses used in demonstration workspaces exist solely to illustrate role-based workflows. Submitting a case or public report in ReturnHome does <strong>not</strong> constitute filing an official police First Information Report (FIR). If someone is missing, please report the disappearance immediately to your local police station or national emergency helpline (such as <strong>112</strong>).
          </p>
        </section>

        {/* Core Safeguards */}
        <section className="space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">How We Handle Safety, Consent &amp; Accuracy</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {principles.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Governance & Links */}
        <section className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>Need to withdraw photo consent, remove a case, or ask questions?</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/privacy" className="px-3.5 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50">
              Read Privacy Policy
            </Link>
            <Link to="/terms" className="px-3.5 py-2 rounded-xl border border-slate-300 font-semibold text-slate-700 hover:bg-slate-50">
              Read Terms of Service
            </Link>
            <Link
              to="/contact"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center gap-1.5"
            >
              Contact Support <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </PublicPageLayout>
  );
};

export default AboutPage;
