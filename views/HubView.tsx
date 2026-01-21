
import React, { useState, useEffect } from 'react';
import { UserProfile, Panne } from '../types';
import { LINE_CONFIG } from '../constants';
import { dataService } from '../services/dataService';

interface HubViewProps {
  user: UserProfile;
  onResetProfile: () => void;
  onNavigateMaintenance: () => void;
}

const HubView: React.FC<HubViewProps> = ({ user, onResetProfile, onNavigateMaintenance }) => {
  const lineStyle = LINE_CONFIG[user.line];
  const trafficUrl = dataService.getTrafficUrl(user.line);

  return (
    <div className="space-y-8 pb-20 animate-fade-in">
      {/* 1. ESPACE SERVICES AGENTS */}
      <section>
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-xl font-black text-slate-800 uppercase tracking-tighter flex items-center gap-2">
            <span className="w-2 h-8 rounded-full" style={{ backgroundColor: lineStyle.color }}></span>
            Espace Services Agent
          </h3>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
            Profil: {user.username}
          </span>
        </div>
        
        {/* BOUTON MAINTENANCE DÉDIÉ (NOUVEAU) */}
        <button 
          onClick={onNavigateMaintenance}
          className="w-full bg-slate-900 text-white p-6 rounded-3xl shadow-xl flex items-center justify-between mb-6 group hover:bg-slate-800 transition-all active:scale-95"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-2xl shadow-lg group-hover:rotate-12 transition-transform">
              🛠️
            </div>
            <div className="text-left">
              <h4 className="text-lg font-black uppercase tracking-tighter leading-none">Espace Maintenance</h4>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mt-1">Signalements & Réparations en direct</p>
            </div>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Grille salaire', icon: '💰', link: 'https://drive.google.com/file/d/1-epZP9267vyJKY0lfwikIXF7mlvkF1gL/preview' },
            { label: 'Calculateur TS', icon: '⏱️', link: 'https://fo-groupe-ratp.github.io/calculer-TS/' },
            { label: 'Livret Traminot', icon: '📖', link: 'https://drive.google.com/file/d/1p-cYICtrz28D0-8qN61F1wbTFvTwZaC-/preview' },
            { label: 'Contacter FO', icon: '📞', link: 'tel:0140000000' },
          ].map((item, idx) => (
            <button 
              key={idx}
              onClick={() => window.open(item.link, '_blank')}
              className="p-6 bg-white border-2 border-slate-100 rounded-3xl flex flex-col items-center gap-3 shadow-md hover:border-slate-300 transition-all active:scale-95 group overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <span className="text-6xl">{item.icon}</span>
              </div>
              <span className="text-4xl group-hover:scale-110 transition-transform relative z-10">{item.icon}</span>
              <span className="text-[11px] font-black uppercase text-slate-900 text-center tracking-tight leading-none relative z-10">{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. INFO TRAFIC */}
      <section className="bg-white rounded-3xl border-2 border-slate-100 shadow-xl overflow-hidden">
        <div 
          className="p-5 text-white flex items-center justify-between"
          style={{ backgroundColor: lineStyle.color }}
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-black uppercase tracking-tighter">Info Trafic</h3>
          </div>
          <button 
            onClick={() => window.open(trafficUrl, '_blank')}
            className="p-2 bg-white/20 rounded-lg hover:bg-white/40 transition-all"
            title="Ouvrir dans un nouvel onglet"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </button>
        </div>
        
        <div className="p-4 bg-white space-y-4">
          <div className="text-center sm:text-left px-2">
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Source Île-de-France Mobilités</p>
             <h4 className="text-sm font-bold text-slate-700 leading-snug">Visualisation en direct du trafic Tram {user.line}</h4>
          </div>

          <div className="relative w-full h-[500px] rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner bg-slate-50">
            <iframe 
              src={trafficUrl}
              className="w-full h-full border-none"
              title="IDFM Traffic Info"
              loading="lazy"
            ></iframe>
            <div className="absolute bottom-0 left-0 w-full p-2 bg-slate-900/10 backdrop-blur-sm flex justify-center pointer-events-none">
               <span className="text-[8px] font-black uppercase text-slate-600 tracking-widest">Contenu officiel IDFM</span>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER SYNDICAL */}
      <div className="bg-white border-l-4 border-red-600 p-8 rounded-3xl shadow-sm italic mt-8">
        <h4 className="text-xs font-black text-red-600 uppercase mb-2 tracking-widest not-italic">FO GROUPE RATP — Solidaire</h4>
        <p className="text-sm text-slate-700 leading-relaxed font-medium">
          "L'action syndicale est là pour vous accompagner quotidiennement. Vos délégués de la ligne {user.line} restent à votre entière disposition."
        </p>
      </div>
    </div>
  );
};

export default HubView;
