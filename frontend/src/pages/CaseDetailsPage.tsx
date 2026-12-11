import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  User as UserIcon, 
  MapPin, 
  Clock, 
  Calendar, 
  ShieldAlert, 
  FileText, 
  Video, 
  Edit, 
  GitCompare, 
  ArrowLeft,
  Phone,
  Building,
  CheckCircle2,
  Printer,
  ChevronDown,
  Lock,
  UserCheck,
  Plus,
  Trash2,
  Share2
} from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import BrandDisclaimer from '../components/branding/BrandDisclaimer';
import LogoMark from '../components/branding/LogoMark';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { updateSocialMetaTags, resetDefaultSocialMetaTags, buildCaseShareUrl, sanitizePublicArea } from '../utils/socialMeta';
import { MissingPersonCase, CandidateMatch, TimelineEvent, CaseStatus, SightingReport } from '../types';

export const CaseDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [caseItem, setCaseItem] = useState<MissingPersonCase | null>(null);
  const [matches, setMatches] = useState<CandidateMatch[]>([]);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [sightings, setSightings] = useState<SightingReport[]>([]);
  const [newSightingArea, setNewSightingArea] = useState('');
  const [newSightingDesc, setNewSightingDesc] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'matches' | 'sightings' | 'timeline' | 'notes'>('info');
  const [investigatorNote, setInvestigatorNote] = useState('');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [statusSuccessMsg, setStatusSuccessMsg] = useState<string | null>(null);
  
  // Access Control & Permission States
  const [accessState, setAccessState] = useState<{ hasAccess: boolean; reason?: string }>({ hasAccess: true });
  const [permRequestMsg, setPermRequestMsg] = useState<string | null>(null);
  const [showGrantModal, setShowGrantModal] = useState(false);
  const [grantEmailInput, setGrantEmailInput] = useState('');
  const [grantSuccessMsg, setGrantSuccessMsg] = useState<string | null>(null);
  const [shareStatusMsg, setShareStatusMsg] = useState<string | null>(null);
  const [showFoundRemoveModal, setShowFoundRemoveModal] = useState(false);

  const [notesList, setNotesList] = useState<string[]>([
    'Case registered following report submission.',
    'Reference photos processed through AI face embedding pipeline.'
  ]);

  const allStatuses: CaseStatus[] = ['Active', 'Under Investigation', 'Potential Match', 'Found', 'Closed'];

  useEffect(() => {
    async function loadCaseDetails() {
      if (!id) return;
      try {
        const res = await apiService.getCaseById(id);
        if (res.case) {
          setCaseItem(res.case);
          const access = await apiService.checkCaseAccess(res.case.caseId, user);
          setAccessState(access);
          const sList = await apiService.getSightings(res.case.caseId);
          setSightings(sList);
        }
        if (res.matches) setMatches(res.matches);
        if (res.timeline) setTimeline(res.timeline);
      } catch (err) {
        console.warn('Server offline');
      }
    }
    loadCaseDetails();
  }, [id, user]);

  useEffect(() => {
    if (!caseItem || caseItem.profileRemoved) return;
    const safeArea = sanitizePublicArea(caseItem.lastSeenLocation);
    const caseTitle = `Missing Person Lead Alert: ${caseItem.name} (${caseItem.age} yrs) — Case ${caseItem.caseId} | ReturnHome`;
    const caseDesc = `General area: ${safeArea} (${caseItem.lastSeenDate}). Phone numbers, home addresses, and live locations are hidden. Review leads on ReturnHome.`;
    const firstPhoto = caseItem.photos?.[0];
    const shareUrl = buildCaseShareUrl(caseItem.caseId, {
      name: caseItem.name,
      age: caseItem.age,
      location: safeArea,
      lastSeenDate: caseItem.lastSeenDate,
      photo: firstPhoto && /^https?:\/\//i.test(firstPhoto) ? firstPhoto : undefined
    });
    updateSocialMetaTags({
      title: caseTitle,
      description: caseDesc,
      image: firstPhoto,
      url: shareUrl
    });
    return () => {
      resetDefaultSocialMetaTags();
    };
  }, [caseItem]);

  const handleUpdateStatus = async (newStatus: CaseStatus) => {
    if (!caseItem) return;
    if (newStatus === 'Found') {
      setShowStatusDropdown(false);
      setShowFoundRemoveModal(true);
      return;
    }
    try {
      const res = await apiService.updateCase(caseItem.caseId, { status: newStatus });
      setCaseItem(res.case);
      setShowStatusDropdown(false);

      const newEvt: TimelineEvent = {
        id: `evt-${Date.now()}`,
        caseId: caseItem.caseId,
        timestamp: new Date().toISOString(),
        user: user?.name || 'Inspector Officer',
        action: `Status Updated to ${newStatus}`,
        description: `Officer updated case status to ${newStatus}.`
      };
      setTimeline((prev) => [newEvt, ...prev]);
      setStatusSuccessMsg(`Status updated to "${newStatus}"!`);
      setTimeout(() => setStatusSuccessMsg(null), 3000);
    } catch {
      // ignore
    }
  };

  const handleVerifyReport = async (verificationStatus: 'Verified' | 'Rejected') => {
    if (!caseItem) return;
    const res = await apiService.verifyCaseReport(caseItem.caseId, verificationStatus);
    if (res.case) setCaseItem(res.case);
    setStatusSuccessMsg(`Report verification marked "${verificationStatus}".`);
    setTimeout(() => setStatusSuccessMsg(null), 3500);
  };

  const handleSubmitSighting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseItem || !newSightingArea.trim() || !newSightingDesc.trim()) return;
    const res = await apiService.submitSighting({
      caseId: caseItem.caseId,
      reportedArea: newSightingArea.trim(),
      description: newSightingDesc.trim(),
      submittedBy: user?.name || 'Approved Coordinator'
    });
    setSightings((prev) => [res.sighting, ...prev]);
    setNewSightingArea('');
    setNewSightingDesc('');
    setStatusSuccessMsg('Sighting logged as Pending Verification.');
    setTimeout(() => setStatusSuccessMsg(null), 3500);
  };

  const handleVerifySighting = async (sightingId: string, status: 'Verified' | 'Rejected') => {
    const res = await apiService.verifySighting(sightingId, status);
    setSightings((prev) => prev.map((s) => (s.sightingId === sightingId ? res.sighting : s)));
    setStatusSuccessMsg(`Sighting ${sightingId} marked "${status}".`);
    setTimeout(() => setStatusSuccessMsg(null), 3500);
  };

  const handleConfirmFoundAndRemove = async () => {
    if (!caseItem) return;
    await apiService.markFoundAndRemoveProfile(caseItem.caseId);
    setShowFoundRemoveModal(false);
    navigate('/cases');
  };

  const handleRequestPermission = async () => {
    if (!caseItem || !user) return;
    const res = await apiService.requestCasePermission(caseItem.caseId, user);
    setPermRequestMsg(res.message);
  };

  const handleGrantPermission = async () => {
    if (!caseItem || !grantEmailInput.trim() || !user) return;
    const res = await apiService.grantCasePermission(caseItem.caseId, grantEmailInput.trim(), user.name);
    setGrantSuccessMsg(res.message);
    setGrantEmailInput('');
    setTimeout(() => {
      setGrantSuccessMsg(null);
      setShowGrantModal(false);
    }, 2000);
  };

  const handleAddNote = () => {
    if (investigatorNote.trim()) {
      const newNote = `${new Date().toLocaleTimeString()} - ${investigatorNote.trim()}`;
      setNotesList([...notesList, newNote]);
      setInvestigatorNote('');

      const newEvt: TimelineEvent = {
        id: `evt-${Date.now()}`,
        caseId: caseItem?.caseId || '',
        timestamp: new Date().toISOString(),
        user: user?.name || 'Investigator Officer',
        action: 'Investigator Note Added',
        description: investigatorNote.trim()
      };
      setTimeline((prev) => [newEvt, ...prev]);
    }
  };

  const handleDeleteCase = async () => {
    if (!caseItem) return;
    if (window.confirm(`Are you sure you want to permanently delete case ${caseItem.caseId} (${caseItem.name})?`)) {
      await apiService.deleteCase(caseItem.caseId);
      navigate('/cases');
    }
  };

  if (!caseItem) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Loading ReturnHome Case Record...</p>
        </div>
      </div>
    );
  }

  // Security Access Boundary Screen
  if (!accessState.hasAccess) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Navbar />
          <main className="flex-1 p-8 flex items-center justify-center">
            <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <span className="text-xs font-mono font-bold text-cyan-400 uppercase bg-cyan-950 px-3 py-1 rounded-full border border-cyan-800">
                  Case #{caseItem.caseId} Restricted
                </span>
                <h2 className="text-2xl font-extrabold text-white">Investigation Permission Required</h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {accessState.reason || 'You need explicit access permission from the Lead Admin or Case Officer to view this investigation.'}
                </p>
              </div>

              {permRequestMsg ? (
                <div className="p-4 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-2xl text-xs font-bold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {permRequestMsg}
                </div>
              ) : (
                <button
                  onClick={handleRequestPermission}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-cyan-600 to-teal-500 text-white font-bold text-xs shadow-lg flex items-center justify-center gap-2"
                >
                  <UserCheck className="w-4 h-4" /> Request Investigation Permission
                </button>
              )}

              <button
                onClick={() => navigate('/cases')}
                className="text-xs text-slate-400 hover:text-white font-semibold underline block mx-auto"
              >
                Return to Case Directory
              </button>
            </div>
          </main>
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 space-y-6 overflow-y-auto">
          {/* Back button & Action Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <button
              onClick={() => navigate('/cases')}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 font-medium"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Case Directory
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Grant Access Button for Admins */}
              {user?.role === 'Admin' && (
                <button
                  onClick={() => setShowGrantModal(true)}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-600/20 border border-cyan-500/40 hover:bg-cyan-600/30 text-xs font-semibold text-cyan-300 flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Grant Investigation Access
                </button>
              )}

              <button
                onClick={async () => {
                  const firstPhoto = caseItem.photos?.[0];
                  const safeArea = sanitizePublicArea(caseItem.lastSeenLocation);
                  const shareUrl = buildCaseShareUrl(caseItem.caseId, {
                    name: caseItem.name,
                    age: caseItem.age,
                    location: safeArea,
                    lastSeenDate: caseItem.lastSeenDate,
                    photo: firstPhoto && /^https?:\/\//i.test(firstPhoto) ? firstPhoto : undefined
                  });
                  const shareTitle = `Missing Person Lead Alert: ${caseItem.name} (${caseItem.age} yrs) — Case ${caseItem.caseId}`;
                  const shareText = `General area: ${safeArea} (${caseItem.lastSeenDate}). Phone numbers & home addresses hidden. Review on ReturnHome.`;
                  try {
                    if (navigator.share) {
                      await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
                      setShareStatusMsg('Case preview shared (phone numbers, addresses & live location excluded).');
                    } else if (navigator.clipboard) {
                      await navigator.clipboard.writeText(shareUrl);
                      setShareStatusMsg(`Redacted share link copied (${shareUrl})`);
                    }
                  } catch {
                    setShareStatusMsg(`Share link ready: ${shareUrl}`);
                  }
                  setTimeout(() => setShareStatusMsg(null), 4000);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-xs font-semibold text-emerald-300 flex items-center gap-1.5"
                title="Copy WhatsApp / Social preview link (excludes phone numbers, home addresses & live coordinates)"
              >
                <Share2 className="w-3.5 h-3.5" /> Share Case Preview
              </button>

              <button
                onClick={() => setShowFoundRemoveModal(true)}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-md flex items-center gap-1.5 transition-colors"
                title="Mark person found and permanently remove profile, photos, addresses & phones"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Person Found — Remove Profile
              </button>

              <button
                onClick={() => navigate(`/cases/${caseItem.caseId}/edit`)}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
              >
                <Edit className="w-3.5 h-3.5 text-cyan-400" /> Edit Case Profile
              </button>
              <button
                onClick={() => navigate('/video-analysis')}
                className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-600 text-xs font-semibold text-slate-200 flex items-center gap-1.5"
              >
                <Video className="w-3.5 h-3.5 text-cyan-400" /> Analyze CCTV Footage
              </button>
              <button
                onClick={() => navigate(`/reports?caseId=${caseItem.caseId}`)}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:opacity-95 text-xs font-semibold text-white shadow-md flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Export Dossier (PDF)
              </button>
              <button
                onClick={handleDeleteCase}
                className="px-3.5 py-1.5 rounded-xl bg-red-500/20 border border-red-500/40 hover:bg-red-500/30 text-xs font-semibold text-red-300 flex items-center gap-1.5 transition-colors"
                title="Delete case permanently"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-400" /> Delete Case
              </button>
            </div>
          </div>

          {/* Person Found — Remove Profile Modal */}
          {showFoundRemoveModal && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
                <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Mark Person Found &amp; Remove Profile
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Confirming <strong>{caseItem.name}</strong> ({caseItem.caseId}) has been found will{' '}
                  <strong>permanently remove</strong> their profile, uploaded photographs, home addresses, contact phone numbers, and match leads from active search and public tracking.
                </p>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setShowFoundRemoveModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmFoundAndRemove}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
                  >
                    Confirm Found &amp; Remove Profile
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Grant Permission Modal */}
          {showGrantModal && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
                <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-cyan-400" /> Grant Investigation Permission
                </h3>
                <p className="text-xs text-slate-400">
                  Authorize an investigator or field analyst by email to view, analyze CCTV feeds, and add notes for Case #{caseItem.caseId}.
                </p>

                {grantSuccessMsg ? (
                  <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {grantSuccessMsg}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      type="email"
                      value={grantEmailInput}
                      onChange={(e) => setGrantEmailInput(e.target.value)}
                      placeholder="e.g. investigator@returnhome.gov.in"
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan-500"
                    />
                    <div className="flex items-center justify-end gap-3 pt-2">
                      <button
                        onClick={() => setShowGrantModal(false)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleGrantPermission}
                        className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md"
                      >
                        Grant Access
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Share Status Banner */}
          {shareStatusMsg && (
            <div className="p-3 bg-cyan-500/20 border border-cyan-500/40 text-cyan-200 rounded-xl text-xs flex items-center gap-2 font-bold">
              <Share2 className="w-4 h-4 text-cyan-300" /> {shareStatusMsg}
            </div>
          )}

          {/* Status Update Success Banner */}
          {statusSuccessMsg && (
            <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center gap-2 font-bold animate-pulse">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {statusSuccessMsg}
            </div>
          )}

          {/* Main Case Banner Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Main Photo */}
              <img
                src={caseItem.photos[0] || 'https://images.unsplash.com/photo-1543610892-0b1f7e6d8ac1?auto=format&fit=crop&w=600&q=80'}
                alt={caseItem.name}
                decoding="async"
                className="w-36 h-44 object-cover rounded-xl border-2 border-slate-700 shadow-md shrink-0"
              />

              {/* Information Overview */}
              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <LogoMark size="sm" theme="dark" />
                    <span className="font-mono font-bold text-cyan-400 text-sm bg-cyan-950/60 border border-cyan-800/40 px-2.5 py-0.5 rounded">
                      {caseItem.caseId}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded ${
                      caseItem.priority === 'Critical' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}>
                      Priority: {caseItem.priority}
                    </span>

                    {/* Interactive Status Selector Dropdown */}
                    <div className="relative">
                      <button
                        onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                        className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1.5 transition-all ${
                          caseItem.status === 'Found'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                            : caseItem.status === 'Closed'
                            ? 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700'
                            : 'bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30'
                        }`}
                      >
                        <span>Status: <strong>{caseItem.status}</strong></span>
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>

                      {showStatusDropdown && (
                        <div className="absolute right-0 mt-2 w-48 bg-slate-950 border border-slate-700 rounded-xl shadow-2xl py-1 z-50 text-xs">
                          <div className="px-3 py-1 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-800">
                            Update Case Status
                          </div>
                          {allStatuses.map((st) => (
                            <button
                              key={st}
                              onClick={() => handleUpdateStatus(st)}
                              className={`w-full text-left px-3 py-1.5 font-semibold hover:bg-slate-800 flex items-center justify-between ${
                                caseItem.status === st ? 'text-cyan-400 font-bold bg-slate-900' : 'text-slate-300'
                              }`}
                            >
                              <span>{st}</span>
                              {caseItem.status === st && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <h1 className="text-2xl font-extrabold text-white">{caseItem.name}</h1>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-300 pt-1">
                  <div>
                    <span className="text-slate-500 block">Age / Gender</span>
                    <strong className="text-white">{caseItem.age} yrs • {caseItem.gender}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Last Seen Date</span>
                    <strong className="text-white">{caseItem.lastSeenDate} ({caseItem.lastSeenTime})</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Last Known Location</span>
                    <strong className="text-white truncate block">{caseItem.lastSeenLocation}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Investigating Officer</span>
                    <strong className="text-cyan-400">{caseItem.createdBy}</strong>
                  </div>
                </div>

                {/* Additional Reference Photos Thumbnails */}
                {caseItem.photos.length > 1 && (
                  <div className="flex items-center gap-2 pt-2">
                    <span className="text-[10px] text-slate-400 font-semibold">Reference Angles:</span>
                    {caseItem.photos.slice(1).map((p, idx) => (
                      <img key={idx} src={p} alt={`Reference angle ${idx + 2} of ${caseItem.name}`} className="w-10 h-10 object-cover rounded-lg border border-slate-700" />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Report Verification Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="text-slate-400 font-semibold">Report Verification:</span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-bold border ${
                  caseItem.verificationStatus === 'Verified'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : caseItem.verificationStatus === 'Rejected'
                    ? 'bg-red-500/20 text-red-300 border-red-500/40'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                }`}
              >
                {caseItem.verificationStatus || 'Pending Verification'}
              </span>
              {caseItem.verifiedBy && (
                <span className="text-[11px] text-slate-400">by {caseItem.verifiedBy}</span>
              )}
            </div>

            {(user?.role === 'Admin' || user?.role === 'Investigator') && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleVerifyReport('Verified')}
                  className="px-3 py-1 rounded-lg bg-emerald-600/25 border border-emerald-500/40 hover:bg-emerald-600/40 text-emerald-200 font-bold"
                >
                  Verify Report
                </button>
                <button
                  onClick={() => handleVerifyReport('Rejected')}
                  className="px-3 py-1 rounded-lg bg-red-600/20 border border-red-500/40 hover:bg-red-600/35 text-red-300 font-bold"
                >
                  Mark Unverified / Reject
                </button>
              </div>
            )}
          </div>

          <BrandDisclaimer variant="compact" />

          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 text-xs font-semibold">
            {[
              { id: 'info', label: 'Person & Case Details' },
              { id: 'matches', label: `Candidate Leads (${matches.length})` },
              { id: 'sightings', label: `Sightings Verification (${sightings.length})` },
              { id: 'timeline', label: `Investigation Timeline (${timeline.length})` },
              { id: 'notes', label: `Investigator Notes (${notesList.length})` }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`pb-3 px-4 transition-colors border-b-2 ${
                  activeTab === t.id
                    ? 'border-cyan-400 text-cyan-400 font-bold'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab 1: Person & Case Details */}
          {activeTab === 'info' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <h3 className="font-bold text-white text-sm pb-2 border-b border-slate-800">Physical Characteristics</h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block">Height</span>
                    <strong className="text-slate-200">{caseItem.height}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Weight</span>
                    <strong className="text-slate-200">{caseItem.weight}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Hair Description</span>
                    <strong className="text-slate-200">{caseItem.hairColor}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Eye Color</span>
                    <strong className="text-slate-200">{caseItem.eyeColor}</strong>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500 block">Distinguishing Features</span>
                    <strong className="text-cyan-400">{caseItem.distinguishingFeatures}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <h3 className="font-bold text-white text-sm pb-2 border-b border-slate-800">Circumstances &amp; Restricted Contact</h3>
                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Disappearance Description</span>
                    <p className="text-slate-300 leading-relaxed">{caseItem.description}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Clothing Description</span>
                    <p className="text-slate-300 leading-relaxed">{caseItem.clothingDescription}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-slate-500 block">Reporting Authority (Approved Access Only)</span>
                    <strong className="text-white">
                      {caseItem.contactAuthority}{' '}
                      {caseItem.contactNumber ? `(${caseItem.contactNumber})` : '(Contact protected)'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sightings Verification Tab */}
          {activeTab === 'sightings' && (
            <div className="space-y-5">
              <form onSubmit={handleSubmitSighting} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h3 className="font-bold text-white text-sm">Log Reported Sighting (Requires Verification)</h3>
                <p className="text-[11px] text-slate-400">
                  All sightings start as <strong>Pending Verification</strong> and do not become active leads until reviewed by an approved investigator.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newSightingArea}
                    onChange={(e) => setNewSightingArea(e.target.value)}
                    placeholder="General Area / Locality (never post home address)"
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-cyan-500"
                  />
                  <input
                    type="text"
                    required
                    value={newSightingDesc}
                    onChange={(e) => setNewSightingDesc(e.target.value)}
                    placeholder="Sighting observation & corroboration notes..."
                    className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-cyan-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs"
                >
                  Submit Sighting for Verification
                </button>
              </form>

              <div className="space-y-3">
                {sightings.length === 0 ? (
                  <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl text-center text-xs text-slate-400">
                    No sightings logged for this case yet.
                  </div>
                ) : (
                  sightings.map((s) => (
                    <div key={s.sightingId} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-cyan-400">{s.sightingId}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              s.verificationStatus === 'Verified'
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                : s.verificationStatus === 'Rejected'
                                ? 'bg-red-500/20 text-red-300 border-red-500/40'
                                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            }`}
                          >
                            {s.verificationStatus}
                          </span>
                        </div>
                        <div className="text-slate-200 font-semibold">{s.reportedArea}</div>
                        <p className="text-slate-400">{s.description}</p>
                        <div className="text-[10px] text-slate-500">
                          Submitted by {s.submittedBy} • {s.verifiedBy ? `Reviewed by ${s.verifiedBy}` : 'Awaiting coordinator review'}
                        </div>
                      </div>

                      {(user?.role === 'Admin' || user?.role === 'Investigator') && s.verificationStatus === 'Pending Verification' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => handleVerifySighting(s.sightingId, 'Verified')}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                          >
                            Verify Sighting
                          </button>
                          <button
                            onClick={() => handleVerifySighting(s.sightingId, 'Rejected')}
                            className="px-3 py-1.5 rounded-lg bg-red-600/20 border border-red-500/40 text-red-300 font-bold"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Candidate Matches */}
          {activeTab === 'matches' && (
            <div className="space-y-4">
              {matches.length === 0 ? (
                <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center text-slate-400 text-xs">
                  No candidate leads flagged yet. Use the <strong>Analyze CCTV Footage</strong> workspace to scan video streams.
                </div>
              ) : (
                matches.map((m) => (
                  <div key={m.matchId} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-sm">Match Candidate #{m.matchId}</span>
                      <span className="font-bold text-emerald-400 font-mono text-xs bg-emerald-950/60 border border-emerald-800/40 px-2.5 py-0.5 rounded">
                        {Math.round(m.similarityScore * 100)}% Similarity Score
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                        <span className="text-[11px] text-slate-400 font-semibold block mb-1">Registered Photo</span>
                        <img src={m.missingPersonPhoto} alt={`Reference portrait of ${m.missingPersonName}`} className="w-full h-40 object-cover rounded-lg border border-slate-700" />
                      </div>
                      <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                        <span className="text-[11px] text-slate-400 font-semibold block mb-1">CCTV Detection ({m.cameraId})</span>
                        <img src={m.detectedFrameUrl} alt={`CCTV candidate frame from ${m.cameraId} at ${m.location}`} className="w-full h-40 object-cover rounded-lg border border-cyan-500/60" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                      <span>Location: <strong className="text-slate-200">{m.location}</strong></span>
                      <button
                        onClick={() => navigate(`/matches?id=${m.matchId}`)}
                        className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs"
                      >
                        Inspect Side-by-Side & Verify
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Tab 3: Timeline */}
          {activeTab === 'timeline' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="space-y-4 relative pl-6 border-l-2 border-slate-800">
                {timeline.map((evt) => (
                  <div key={evt.id} className="relative space-y-1">
                    <div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-cyan-500 border-2 border-slate-900" />
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{evt.action}</span>
                      <span className="text-[11px] text-slate-400">{evt.timestamp.slice(0, 16).replace('T', ' ')}</span>
                    </div>
                    <p className="text-xs text-slate-300">{evt.description}</p>
                    <span className="text-[10px] text-cyan-400 font-mono block">Logged by {evt.user}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 4: Notes */}
          {activeTab === 'notes' && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={investigatorNote}
                  onChange={(e) => setInvestigatorNote(e.target.value)}
                  placeholder="Enter investigator log note..."
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-cyan-500"
                />
                <button
                  onClick={handleAddNote}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs"
                >
                  Add Note
                </button>
              </div>

              <div className="space-y-2 pt-2">
                {notesList.map((n, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300">
                    {n}
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default CaseDetailsPage;
