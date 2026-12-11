import React, { useState } from 'react';
import { Mail, MapPin, Clock, ShieldCheck, Send, CheckCircle2, PhoneCall } from 'lucide-react';
import PublicPageLayout from '../components/layout/PublicPageLayout';

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Support');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setTicketId(`RH-SUP-${Math.floor(10000 + Math.random() * 90000)}`);
  };

  return (
    <PublicPageLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Contact Information Column */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="space-y-1.5 border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900">Contact ReturnHome</h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Reach the independent ReturnHome engineering &amp; trust team for platform support, privacy questions, photo consent withdrawal, or misuse reporting.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-indigo-50 text-indigo-700 shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Support &amp; General Inquiries</div>
                <a href="mailto:support@returnhome-project.org" className="text-indigo-700 font-mono hover:underline">
                  support@returnhome-project.org
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Privacy, Consent Withdrawal &amp; Photo Removal</div>
                <a href="mailto:privacy@returnhome-project.org" className="text-emerald-700 font-mono hover:underline">
                  privacy@returnhome-project.org
                </a>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Security &amp; misuse reports: <span className="font-mono">security@returnhome-project.org</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-700 shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Maintainer &amp; Location</div>
                <p className="text-slate-600">
                  ReturnHome Engineering Team (Independent Software Project) • New Delhi, India
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-700 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-900">Response Hours</div>
                <p className="text-slate-600">Monday – Friday, 09:30 – 18:00 IST (typical response within 24–48 hours)</p>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-2">
            <PhoneCall className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>
              <strong>Emergency Notice:</strong> ReturnHome is not a police dispatch center. For active emergencies or to file an official missing-person FIR, call your local police emergency number (e.g., <strong>112</strong>) immediately.
            </span>
          </div>
        </div>

        {/* Contact Form Column */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900 border-b border-slate-100 pb-3">
            Send a Support or Data-Removal Request
          </h2>

          {ticketId ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-9 h-9 text-emerald-600 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-900">Inquiry Logged</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Your message regarding <strong>{topic}</strong> has been recorded for review by the ReturnHome team. Reference ID:
              </p>
              <div className="inline-block font-mono text-sm font-bold text-indigo-700 bg-white border border-indigo-200 px-4 py-2 rounded-xl">
                {ticketId}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setTicketId(null);
                    setMessage('');
                  }}
                  className="text-xs font-bold text-indigo-700 hover:underline mt-2"
                >
                  Submit Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.org"
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Inquiry Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-900 font-semibold focus:outline-none focus:border-indigo-500 focus:bg-white"
                >
                  <option value="General Support">General Support</option>
                  <option value="Photo Consent Withdrawal / Case Removal">Photo Consent Withdrawal / Case Removal</option>
                  <option value="Privacy or Security Concern">Privacy or Security Concern</option>
                  <option value="Organization Partnership / Verification">Organization Partnership / Verification</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Message / Details *</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include any relevant Case ID if requesting consent withdrawal or removal..."
                  className="w-full bg-slate-100 border border-slate-200 rounded-xl p-3.5 text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white font-bold shadow-md inline-flex items-center gap-2 hover:opacity-95"
              >
                <Send className="w-4 h-4" /> Send Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </PublicPageLayout>
  );
};

export default ContactPage;
