import React, { useState, useEffect } from 'react';
import { UserCheck, ShieldOff, CheckCircle2, Clock } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import LogoMark from '../components/branding/LogoMark';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';

export const UsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadUsers = async () => {
    const list = await apiService.getUsers();
    setUsers(list);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleApprovalChange = async (userId: string, approvalStatus: 'Approved' | 'Pending' | 'Revoked') => {
    const res = await apiService.updateUserApproval(userId, approvalStatus);
    setFeedback(res.message);
    await loadUsers();
    setTimeout(() => setFeedback(null), 3500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />

        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center gap-3">
              <LogoMark size="md" theme="dark" />
              <div>
                <h1 className="text-xl font-bold text-white">Approved Users &amp; Role Access Control (RBAC)</h1>
                <p className="text-xs text-slate-400">
                  Sensitive case records, phones, home addresses, and photos are restricted exclusively to administrator-approved users.
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
              Pending accounts are blocked from case data until approved
            </span>
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> {feedback}
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                  <th className="py-3 px-3">User</th>
                  <th className="py-3 px-3">Email</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3">Organization</th>
                  <th className="py-3 px-3">Approval</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => {
                  const approval = u.approvalStatus || 'Pending';
                  return (
                    <tr key={u.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-3 font-semibold text-white">{u.name}</td>
                      <td className="py-3 px-3 text-slate-300">{u.email}</td>
                      <td className="py-3 px-3">
                        <span className="font-mono text-[10px] font-bold bg-cyan-950/60 border border-cyan-800/40 text-cyan-400 px-2 py-0.5 rounded">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-400">{u.organization}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                            approval === 'Approved'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              : approval === 'Revoked'
                              ? 'bg-red-500/20 text-red-300 border-red-500/30'
                              : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          {approval === 'Approved' ? <UserCheck className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {approval}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-2">
                        {currentUser?.role === 'Admin' && (
                          <>
                            {approval !== 'Approved' && (
                              <button
                                onClick={() => handleApprovalChange(u.id, 'Approved')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                              >
                                Approve
                              </button>
                            )}
                            {approval !== 'Revoked' && u.email !== currentUser.email && (
                              <button
                                onClick={() => handleApprovalChange(u.id, 'Revoked')}
                                className="px-2.5 py-1 rounded-lg bg-red-600/20 border border-red-500/40 hover:bg-red-600/30 text-red-300 font-bold text-[11px] inline-flex items-center gap-1"
                              >
                                <ShieldOff className="w-3 h-3" /> Revoke
                              </button>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default UsersPage;
