
import { Panne, Line } from '../types';
import { LINE_CONFIG } from '../constants';

export interface TrafficStatus {
  line: string;
  title: string;
  message: string;
  slug: 'normal' | 'alert' | 'critical';
}

// Mapping des codes de lignes Île-de-France Mobilités pour le trafic
const IDFM_LINE_CODES: Record<Line, string> = {
  [Line.T1]: 'C01389',
  [Line.T2]: 'C01390',
  [Line.T3A]: 'C01391',
  [Line.T3B]: 'C01392',
  [Line.T5]: 'C01394',
  [Line.T6]: 'C01395',
  [Line.T7]: 'C01396',
  [Line.T8]: 'C01397',
};

export const dataService = {
  /**
   * Récupère l'état du trafic en temps réel via l'API RATP (Source officielle)
   */
  async fetchTrafficStatus(line: Line): Promise<TrafficStatus> {
    try {
      // Transformation pour l'API : T3A -> 3a, T1 -> 1
      let lineId = line.replace('T', '').toLowerCase();
      
      const response = await fetch(`https://api-ratp.pierre-grimaud.fr/v4/traffic/trams/${lineId}`);
      
      if (!response.ok) throw new Error(`Serveur indisponible`);
      
      const data = await response.json();
      const result = data.result;
      
      let slug: 'normal' | 'alert' | 'critical' = 'normal';
      const msg = (result.message || "").toLowerCase();
      
      if (msg.includes('perturbé') || msg.includes('interrompu') || msg.includes('incident')) {
        slug = 'critical';
      } else if (msg.includes('travaux') || msg.includes('ralenti') || msg.includes('attention')) {
        slug = 'alert';
      }

      return {
        line: line,
        title: result.title || "Trafic",
        message: result.message || "Information non disponible",
        slug: slug
      };
    } catch (error) {
      console.error("Traffic Error:", error);
      return {
        line: line,
        title: "Info non récupérable",
        message: "Impossible de charger le flux en direct.",
        slug: 'alert'
      };
    }
  },

  /**
   * Récupère les pannes (signalements en cours) depuis le Google Sheets (GID 1581258775)
   */
  async fetchMaintenanceData(line: Line): Promise<Panne[]> {
    const config = LINE_CONFIG[line];
    if (!config.maintenanceSheetId) return [];

    try {
      const gid = '1581258775';
      const url = `https://docs.google.com/spreadsheets/d/e/${config.maintenanceSheetId}/pub?gid=${gid}&output=csv`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);
      
      const csvText = await response.text();
      const rows = csvText.split(/\r?\n/);
      if (rows.length <= 1) return [];

      const dataRows = rows.slice(1);
      
      return dataRows.map(row => {
        const columns: string[] = [];
        let currentCell = '';
        let inQuotes = false;
        
        for (let i = 0; i < row.length; i++) {
          const char = row[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            columns.push(currentCell.trim());
            currentCell = '';
          } else {
            currentCell += char;
          }
        }
        columns.push(currentCell.trim());

        const clean = (val: string) => val.replace(/^"|"$/g, '').trim();

        return {
          rame: clean(columns[1] || ''), 
          type: 'M1' as 'M1' | 'M2',
          description: clean(columns[2] || 'Défaut technique'),
          date: clean(columns[6] || '--/--/----')
        };
      }).filter((p: Panne) => p.rame !== '');
      
    } catch (error) {
      console.error("Erreur maintenance:", error);
      return [];
    }
  },

  /**
   * Récupère les réparations effectuées depuis le Google Sheets (GID 1373496983)
   */
  async fetchRepairsData(line: Line): Promise<Panne[]> {
    const config = LINE_CONFIG[line];
    if (!config.maintenanceSheetId) return [];

    try {
      const gid = '1373496983';
      const url = `https://docs.google.com/spreadsheets/d/e/${config.maintenanceSheetId}/pub?gid=${gid}&output=csv`;
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);
      
      const csvText = await response.text();
      const rows = csvText.split(/\r?\n/);
      if (rows.length <= 1) return [];

      const dataRows = rows.slice(1);
      
      return dataRows.map(row => {
        const columns: string[] = [];
        let currentCell = '';
        let inQuotes = false;
        
        for (let i = 0; i < row.length; i++) {
          const char = row[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            columns.push(currentCell.trim());
            currentCell = '';
          } else {
            currentCell += char;
          }
        }
        columns.push(currentCell.trim());

        const clean = (val: string) => val.replace(/^"|"$/g, '').trim();

        return {
          rame: clean(columns[1] || ''), 
          type: 'M1' as 'M1' | 'M2',
          description: clean(columns[2] || 'Réparation effectuée'),
          date: clean(columns[6] || '--/--/----')
        };
      }).filter((p: Panne) => p.rame !== '');
      
    } catch (error) {
      console.error("Erreur réparations:", error);
      return [];
    }
  },

  /**
   * Génère le lien officiel d'information trafic (Île-de-France Mobilités)
   */
  getTrafficUrl(line: Line): string {
    const code = IDFM_LINE_CODES[line] || 'C01390';
    return `https://me-deplacer.iledefrance-mobilites.fr/infos-trafic/detail/line%3AIDFM%3A${code}`;
  }
};
