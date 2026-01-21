
import { UserProfile, Line, Profession } from '../types';

const STORAGE_KEY_USER = 'ratp_user_profile';
const AUTH_SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vS7MHE-jOVD0saShpO9ML_kn_WLeel_NwkLjW0Abp_mDI0qKmz25O0MLJSsHMiauA2TlNQT5cOcWiSL/pub?output=csv';

export const authService = {
  getStoredProfile: (): UserProfile | null => {
    const data = localStorage.getItem(STORAGE_KEY_USER);
    return data ? JSON.parse(data) : null;
  },

  /**
   * Vérifie les identifiants et récupère les infos métier/ligne via le Google Sheets
   * Col A: Identifiant, Col B: Password, Col C: Ligne, Col D: Métier
   */
  login: async (username: string, password: string): Promise<UserProfile | null> => {
    try {
      const response = await fetch(AUTH_SHEET_CSV_URL);
      if (!response.ok) throw new Error("Erreur de récupération des accès");
      
      const csvText = await response.text();
      const rows = csvText.split(/\r?\n/);
      
      // On ignore l'en-tête (index 0)
      for (let i = 1; i < rows.length; i++) {
        // Nettoyage des colonnes (gestion des guillemets et espaces)
        const columns = rows[i].split(',').map(c => c.replace(/^"|"$/g, '').trim());
        
        if (columns.length < 4) continue;

        const sheetUser = columns[0];
        const sheetPass = columns[1];
        const sheetLine = columns[2] as Line; // Col C: Ligne
        const sheetProfession = columns[3] as Profession; // Col D: Métier
        
        // Comparaison insensible à la casse
        if (sheetUser.toLowerCase() === username.toLowerCase() && sheetPass === password) {
          return {
            username: sheetUser.toLowerCase(), // On stocke en minuscules (ex: cl237323)
            profession: sheetProfession,
            line: sheetLine,
            matricule: sheetUser.replace(/\D/g, '') || "000000"
          };
        }
      }
      return null;
    } catch (error) {
      console.error("Auth Service Error:", error);
      return null;
    }
  },

  saveProfile: (profile: UserProfile): void => {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(profile));
  },

  clearProfile: (): void => {
    localStorage.removeItem(STORAGE_KEY_USER);
  }
};
