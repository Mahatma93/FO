
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  onBack?: () => void;
  onLogout?: () => void;
  themeColor?: string;
  hideLogo?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, title, onBack, onLogout, themeColor = '#e2001a', hideLogo = false }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header 
        className="text-white shadow-lg p-4 sticky top-0 z-50 transition-colors duration-500"
        style={{ backgroundColor: themeColor }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {onBack && (
              <button onClick={onBack} className="p-2 hover:bg-white/20 rounded-full transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}
            {!hideLogo && (
              <img 
                src="https://drive.google.com/uc?export=view&id=1qXolx1-quPNA8yyvH9E2MZBD0PfTiUXL" 
                alt="FO Logo" 
                className="h-8 w-auto brightness-0 invert"
              />
            )}
            <div className="flex flex-col">
              <h1 className="text-xl font-black tracking-tighter leading-none">FO GROUPE RATP</h1>
              <span className="text-[9px] uppercase tracking-widest opacity-80 font-black">Espace Agent Connecté</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {onLogout && (
              <button 
                onClick={onLogout}
                className="text-[10px] font-black border-2 border-white/30 hover:bg-white hover:text-slate-900 px-3 py-1.5 rounded-xl transition-all uppercase tracking-widest"
              >
                Quitter
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {title && (
          <h2 
            className="text-2xl font-black text-slate-800 mb-6 border-b-4 inline-block pb-1 uppercase tracking-tighter"
            style={{ borderColor: themeColor }}
          >
            {title}
          </h2>
        )}
        {children}
      </main>

      <footer className="p-8 text-center border-t bg-white">
        <p className="font-black text-slate-400 text-[10px] uppercase tracking-[0.3em] mb-1">FO Groupe RATP — Syndicat Force Ouvrière</p>
        <p className="text-slate-300 text-[9px] font-bold uppercase">© 2026 — Sécurité & Confidentialité des Données Agents</p>
      </footer>
    </div>
  );
};

export default Layout;
