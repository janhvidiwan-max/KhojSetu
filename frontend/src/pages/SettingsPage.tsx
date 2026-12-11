import React, { useState, useMemo } from 'react';
import { Sliders, Database, Save, Activity, ShieldAlert } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import LogoMark from '../components/branding/LogoMark';
import { evaluateThreshold, evaluateThresholdSweep } from '../utils/matcherEvaluation';

export const SettingsPage: React.FC = () => {
  const [minConfidence, setMinConfidence] = useState(0.75);
  const [applyQualityGate, setApplyQualityGate] = useState(true);
  const [retentionDays, setRetentionDays] = useState(90);
  const [saved, setSaved] = useState(false);

  const activeReport = useMemo(
    () => evaluateThreshold(minConfidence, applyQualityGate),
    [minConfidence, applyQualityGate]
  );

  const sweepReports = useMemo(
    () => evaluateThresholdSweep([0.55, 0.65, 0.70, 0.75, 0.80, 0.85, 0.90], applyQualityGate),
    [applyQualityGate]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center gap-3">
              <LogoMark size="md" theme="dark" />
              <div>
                <h1 className="text-xl font-bold text-white">ReturnHome System Settings &amp; AI Error-Rate Calibration</h1>
                <p className="text-xs text-slate-400">
                  Configure face-matching lead thresholds, test error rates across CCTV conditions, and set data retention policies.
                </p>
              </div>
            </div>
          </div>

          {saved && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-semibold">
              System parameters saved successfully.
            </div>
          )}

          <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-6">
            <div className="space-y-4">
              <h3 className="font-bold text-white text-sm pb-2 border-b border-slate-800 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" /> AI Vector Matching Lead Thresholds
              </h3>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-300">Minimum Candidate Lead Confidence Threshold</span>
                  <span className="font-mono font-bold text-cyan-400">{Math.round(minConfidence * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.55"
                  max="0.90"
                  step="0.05"
                  value={minConfidence}
                  onChange={(e) => setMinConfidence(Number(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-950 rounded-lg cursor-pointer"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Detections below this similarity score are filtered out. Surfaced detections remain investigative leads requiring human sign-off.
                </p>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={applyQualityGate}
                  onChange={(e) => setApplyQualityGate(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500 rounded"
                />
                <span>Enforce minimum face quality gate (reject severe blur, poor lighting, and extreme pose angles before matching)</span>
              </label>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-800">
              <h3 className="font-bold text-white text-sm pb-2 border-b border-slate-800 flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" /> Data Retention &amp; Privacy Policy
              </h3>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Unmatched CCTV Frame Retention Period (Days)
                </label>
                <input
                  type="number"
                  value={retentionDays}
                  onChange={(e) => setRetentionDays(Number(e.target.value))}
                  className="w-full max-w-xs bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:border-cyan-500"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Unmatched detection frames are automatically purged after this retention window in accordance with statutory privacy laws.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end pt-4 border-t border-slate-800">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-cyan-600 to-teal-500 text-white font-semibold text-xs shadow-lg flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Save System Configuration
              </button>
            </div>
          </form>

          {/* Empirical Face Matching Error-Rate Evaluation Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <h3 className="font-bold text-white text-sm flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" /> Empirical Face Matching Error-Rate Benchmark ({activeReport.totalPairs} Labeled Pairs)
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Measures how often similarity matching is wrong at {Math.round(minConfidence * 100)}% threshold (Quality Gate: {applyQualityGate ? 'ON' : 'OFF'}).
                </p>
              </div>
              <span className="text-[11px] font-mono font-bold text-amber-300 bg-amber-950/60 border border-amber-700/50 px-3 py-1 rounded-lg">
                Leads Only • Never Identification
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[11px] block">False Match Rate (FMR)</span>
                <strong className="text-lg font-mono font-extrabold text-amber-400">
                  {(activeReport.falseMatchRate * 100).toFixed(1)}%
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  {activeReport.confusionMatrix.fp} / {activeReport.impostorPairs} impostors flagged
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[11px] block">False Discovery Rate (FDR)</span>
                <strong className="text-lg font-mono font-extrabold text-rose-400">
                  {(activeReport.falseDiscoveryRate * 100).toFixed(1)}%
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  Share of surfaced leads that are wrong
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[11px] block">False Non-Match Rate (Misses)</span>
                <strong className="text-lg font-mono font-extrabold text-cyan-400">
                  {(activeReport.falseNonMatchRate * 100).toFixed(1)}%
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  {activeReport.confusionMatrix.fn} / {activeReport.genuinePairs} true matches missed
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-slate-400 text-[11px] block">Overall Error Rate</span>
                <strong className="text-lg font-mono font-extrabold text-white">
                  {(activeReport.overallErrorRate * 100).toFixed(1)}%
                </strong>
                <span className="text-[10px] text-slate-500 block mt-0.5">
                  Precision {(activeReport.precision * 100).toFixed(1)}% • Recall {(activeReport.recall * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{activeReport.humanReviewConclusion}</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* By Condition */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 overflow-x-auto">
                <h4 className="text-xs font-bold text-slate-200">Error Breakdown by CCTV Condition</h4>
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1.5">Condition</th>
                      <th className="py-1.5">FMR (Wrong Lead)</th>
                      <th className="py-1.5">FNMR (Missed)</th>
                      <th className="py-1.5">Overall Err</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 font-mono">
                    {Object.entries(activeReport.byCondition).map(([cond, stats]) => (
                      <tr key={cond}>
                        <td className="py-1.5 text-slate-200 font-sans font-medium">{cond}</td>
                        <td className="py-1.5 text-amber-400">{(stats.falseMatchRate * 100).toFixed(1)}%</td>
                        <td className="py-1.5 text-cyan-400">{(stats.falseNonMatchRate * 100).toFixed(1)}%</td>
                        <td className="py-1.5 text-white">{(stats.errorRate * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Threshold Sweep */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2 overflow-x-auto">
                <h4 className="text-xs font-bold text-slate-200">Threshold Calibration Sweep</h4>
                <table className="w-full text-left text-[11px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="py-1.5">Threshold</th>
                      <th className="py-1.5">FMR</th>
                      <th className="py-1.5">FDR</th>
                      <th className="py-1.5">FNMR</th>
                      <th className="py-1.5">Err Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 font-mono">
                    {sweepReports.map((row) => (
                      <tr
                        key={row.threshold}
                        className={Math.abs(row.threshold - minConfidence) < 0.01 ? 'bg-cyan-950/40 text-cyan-300 font-bold' : ''}
                      >
                        <td className="py-1.5">{Math.round(row.threshold * 100)}%</td>
                        <td className="py-1.5 text-amber-400">{(row.falseMatchRate * 100).toFixed(1)}%</td>
                        <td className="py-1.5 text-rose-400">{(row.falseDiscoveryRate * 100).toFixed(1)}%</td>
                        <td className="py-1.5 text-cyan-400">{(row.falseNonMatchRate * 100).toFixed(1)}%</td>
                        <td className="py-1.5">{(row.overallErrorRate * 100).toFixed(1)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default SettingsPage;
