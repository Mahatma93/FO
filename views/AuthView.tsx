
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { UserProfile } from '../types';

interface AuthViewProps {
  onAuthenticated: (profile: UserProfile) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ onAuthenticated }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const profile = await authService.login(username, password);
    
    if (profile) {
      // Le profil contient déjà la ligne et le métier récupérés du Sheets
      authService.saveProfile(profile);
      onAuthenticated(profile);
    } else {
      setError("Identifiant ou mot de passe incorrect. Vérifiez vos accès FO.");
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col justify-center items-center py-6 sm:py-10 min-h-[80vh] animate-fade-in">
      <div className="bg-white p-6 sm:p-10 rounded-3xl shadow-2xl w-full max-w-md border-t-8 border-[#e2001a] relative">
        <div className="text-center mb-10">
          <div className="inline-block p-5 bg-red-50 rounded-3xl mb-4 shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-[#e2001a]" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Connexion FO</h2>
          <p className="text-slate-500 mt-2 text-sm font-bold">Accès réservé aux agents syndiqués.</p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-[#e2001a] text-[#e2001a] p-4 mb-6 text-xs font-black rounded-r-lg animate-pulse">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-900 mb-1.5 uppercase tracking-widest">Identifiant Agent</label>
              <input 
                type="text" 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ex: cl237323"
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:ring-4 focus:ring-[#e2001a]/10 focus:border-[#e2001a] outline-none transition-all shadow-sm font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-900 mb-1.5 uppercase tracking-widest">Mot de passe</label>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-xl focus:ring-4 focus:ring-[#e2001a]/10 focus:border-[#e2001a] outline-none transition-all shadow-sm font-bold text-slate-900"
              />
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-tight">
              La ligne et le métier seront récupérés <br/>automatiquement depuis votre profil.
            </p>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full py-4 px-4 bg-[#e2001a] text-white font-black rounded-2xl shadow-lg transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2 ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#c00016] active:scale-95'}`}
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              "Se connecter"
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
            FO — Vos droits, notre combat.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthView;
