
import React, { useState, useEffect } from 'react';
import { UserProfile, Panne } from '../types';
import { LINE_CONFIG } from '../constants';
import { dataService } from '../services/dataService';

interface MaintenanceViewProps {
  user: UserProfile;
  onBack: () => void;
}

const MaintenanceView: React.FC<MaintenanceViewProps> = ({ user, onBack }) => {
  const [selectedRamePannes, setSelectedRamePannes] = useState<string>('');
  const [selectedRameRepairs, setSelectedRameRepairs] = useState<string>('');
  
  const [pannes, setPannes] = useState<Panne[]>([]);
  const [repairs, setRepairs] = useState<Panne[]>([]);
  
  const [isLoadingPannes, setIsLoadingPannes] = useState(true);
  const [isLoadingRepairs, setIsLoadingRepairs] = useState(true);

  const lineStyle = LINE_CONFIG[user.line];

  useEffect(() => {
    refreshAll();
  }, [user.line]);

  const refreshAll = async () => {
    fetchPannes();
    fetchRepairs();
  };

  const fetchPannes = async () => {
    setIsLoadingPannes(true);
    const data = await dataService.fetchMaintenanceData(user.line);
    setPannes(data);
    setIsLoadingPannes(false);
  };

  const fetchRepairs = async () => {
    setIsLoadingRepairs(true);
    const data = await dataService.fetchRepairsData(user.line);
    setRepairs(data);
    setIsLoadingRepairs(false);
  };

  const filteredPannes = pannes.filter(p => !selectedRamePannes || p.rame.includes(selectedRamePannes));
  const filteredRepairs = repairs.filter(r => !selectedRameRepairs || r.rame.includes(selectedRameRepairs));

  const ramesPannes = Array.from(new Set(pannes.map(p => p.rame))).sort();
  const ramesRepairs = Array.from(new Set(repairs.map(r => r.rame))).sort();

  return (
    <div className="space-y-8 pb-20 animate-fade-in">
      {/* HEADER SECTION */}
      <div className="flex flex-col gap-4">
        <button 
          onClick={() => window.open('https://docs.google.com/forms/d/e/1FAIpQLSdIvw2GZgx4Ai9WJQRw-gy82pwmLybgF_LHmeGUkhkoGcSUAg/viewform', '_blank')}
          className="w-full bg-[#e2001a] text-white p-6 rounded-3xl shadow-xl flex items-center justify-center gap-4 hover:bg-red-700 transition-all active:scale-95 group overflow-hidden relative"
        >
          <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
          <span className="text-4xl">⚠️</span>
          <div className="text-left">
            <h4 className="text-xl font-black uppercase tracking-tighter leading-none">Signaler une Panne</h4>
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mt-1">Accès direct au formulaire technique</p>
          </div>
        </button>
      </div>

      {/* SECTION 1: PANNES EN COURS */}
      <section className="bg-white rounded-3xl border-2 border-slate-100 shadow-xl overflow-hidden">
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-black uppercase tracking-tighter">Signalements en cours</h3>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={fetchPannes} 
              className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ${isLoadingPannes ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <select 
              value={selectedRamePannes}
              onChange={(e) => setSelectedRamePannes(e.target.value)}
              className="bg-slate-800 text-white text-[9px] font-black uppercase py-2 px-2 rounded-lg outline-none border-b-2 border-red-500"
            >
              <option value="">RAME</option>
              {ramesPannes.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>

        <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
          {isLoadingPannes ? (
            <div className="p-16 text-center">
              <div className="w-8 h-8 border-4 border-slate-200 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-[10px] font-black uppercase text-slate-400">Recherche pannes actives...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-widest border-b sticky top-0 z-10">
                <tr>
                  <th className="p-4 bg-slate-50">Rame</th>
                  <th className="p-4 bg-slate-50">Signalement</th>
                  <th className="p-4 bg-slate-50 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredPannes.length > 0 ? filteredPannes.map((p, i) => (
                  <tr key={i} className="hover:bg-red-50/30 transition-colors">
                    <td className="p-4">
                       <span className="bg-slate-100 px-3 py-1 rounded-lg font-black text-slate-900 border border-slate-200">
                         {p.rame}
                       </span>
                    </td>
                    <td className="p-4 text-slate-700 font-bold leading-tight">{p.description}</td>
                    <td className="p-4 text-right text-slate-400 font-mono text-[10px]">{p.date}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="p-12 text-center text-slate-400 italic">Aucune panne signalée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* SECTION 2: RÉPARATIONS EFFECTUÉES */}
      <section className="bg-white rounded-3xl border-2 border-slate-100 shadow-xl overflow-hidden">
        <div className="bg-slate-800 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-600 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-black uppercase tracking-tighter">Réparations effectuées</h3>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={fetchRepairs} 
              className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ${isLoadingRepairs ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <select 
              value={selectedRameRepairs}
              onChange={(e) => setSelectedRameRepairs(e.target.value)}
              className="bg-slate-700 text-white text-[9px] font-black uppercase py-2 px-2 rounded-lg outline-none border-b-2 border-green-500"
            >
              <option value="">RAME</option>
              {ramesRepairs.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        </div>

        <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
          {isLoadingRepairs ? (
            <div className="p-16 text-center">
              <div className="w-8 h-8 border-4 border-slate-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-[10px] font-black uppercase text-slate-400">Lecture de l'historique...</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-slate-400 text-[9px] font-black uppercase tracking-widest border-b sticky top-0 z-10">
                <tr>
                  <th className="p-4 bg-slate-50">Rame</th>
                  <th className="p-4 bg-slate-50">Intervention</th>
                  <th className="p-4 bg-slate-50 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredRepairs.length > 0 ? filteredRepairs.map((r, i) => (
                  <tr key={i} className="hover:bg-green-50/30 transition-colors">
                    <td className="p-4">
                       <span className="bg-slate-100 px-3 py-1 rounded-lg font-black text-slate-900 border border-slate-200">
                         {r.rame}
                       </span>
                    </td>
                    <td className="p-4 text-slate-700 font-bold leading-tight">{r.description}</td>
                    <td className="p-4 text-right text-slate-400 font-mono text-[10px]">{r.date}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="p-12 text-center text-slate-400 italic">Aucune réparation enregistrée.</td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* REFRESH GLOBAL */}
      <button 
        onClick={refreshAll}
        className="w-full py-4 bg-slate-100 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Actualiser toutes les données
      </button>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f1f1; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #888; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #555; }
      `}} />
    </div>
  );
};

export default MaintenanceView;
