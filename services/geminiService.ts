
import { GoogleGenAI, Type } from "@google/genai";
import { LINE_CONFIG } from "../constants";
import { Line } from "../types";

// We create the instance inside each call to ensure the latest API key is used
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  // Use gemini-3-pro-preview for complex reasoning tasks
  async askAssistant(question: string, profession: string, line: string) {
    try {
      const ai = getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview', // Pro for better reasoning
        contents: question,
        config: {
          systemInstruction: `Tu es un assistant expert pour les agents du syndicat FO GROUPE RATP (Métier: ${profession}, Ligne: ${line}). Ton ton est solidaire, professionnel et expert. Réponds en français de manière claire. Aide les agents sur les procédures d'exploitation, les droits du travail chez la RATP, et les questions techniques liées à la ligne ${line}.`,
          temperature: 0.7,
        },
      });
      // Accessing .text property directly
      return response.text || "Désolé, je ne peux pas répondre pour le moment.";
    } catch (error) {
      console.error("Gemini Error:", error);
      throw error;
    }
  },

  // Use gemini-3-pro-preview for tasks requiring search grounding
  async getLiveTransitInfo(line: string, station: string = "") {
    try {
      const ai = getAI();
      const prompt = station 
        ? `Consulte le site RATP pour la ligne de tram ${line} et donne-moi la situation du trafic actuelle ainsi que les 3 prochains passages à la station "${station}". Réponds de manière structurée.`
        : `Consulte le site RATP pour la ligne de tram ${line} et donne-moi uniquement la situation du trafic actuelle.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview', 
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      return {
        text: response.text || "Informations non disponibles.",
        // Extracting website URLs from groundingChunks as per guidelines
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      };
    } catch (error) {
      console.error("Gemini Transit Error:", error);
      throw error;
    }
  },

  // Use gemini-3-pro-preview for data-heavy tasks with search
  async getFullLineBoard(line: string) {
    try {
      const ai = getAI();
      const prompt = `Agis comme un moniteur de trafic RATP. Consulte les horaires temps réel pour TOUTE la ligne de tram ${line}. 
      Liste les stations principales et pour chaque station, donne les 2 prochains passages (Destination et temps d'attente). 
      Réponds sous forme de liste claire et concise, facile à lire pour un agent en service.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      return {
        text: response.text || "Impossible de charger le tableau de bord de la ligne.",
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      };
    } catch (error) {
      console.error("Gemini Line Board Error:", error);
      throw error;
    }
  },

  // Switched from gemini-3-pro-image-preview to gemini-3-pro-preview 
  // to allow responseMimeType and responseSchema which are prohibited on nano banana models.
  async fetchMaintenanceData(line: Line) {
    try {
      const config = LINE_CONFIG[line];
      const sheetId = config.maintenanceSheetId;
      const sheetUrl = sheetId ? `https://docs.google.com/spreadsheets/d/${sheetId}/edit` : undefined;
      const ai = getAI();
      
      const prompt = sheetUrl 
        ? `Accède EXCLUSIVEMENT à ce document Google Sheets de maintenance : ${sheetUrl}.
           Regarde précisément la feuille (onglet) nommée "panne".
           Extrais les données des pannes listées. 
           Identifie les colonnes correspondant au numéro de rame, à la loge (M1 ou M2), à la description de la panne et à la date du signalement.`
        : `Recherche et extrais les données depuis le document de suivi "Maintenance Ligne ${line}" (format tableur/Google Sheets).
           Tu dois identifier les pannes en cours en consultant les dernières entrées du registre technique.`;

      const finalPrompt = `${prompt}
      Retourne une liste d'objets JSON avec les clés suivantes : 
      - rame: le numéro de la rame (ex: "434")
      - type: la loge concernée ("M1" ou "M2")
      - description: le détail technique de l'avarie
      - date: la date du signalement (Format DD/MM/YYYY si possible, sinon YYYY-MM-DD)
      
      Format de réponse attendu (JSON uniquement) :
      [
        {"rame": "Numéro", "type": "M1/M2", "description": "Détails", "date": "Date"}
      ]
      Si aucune donnée n'est trouvée dans le document de la ligne ${line} ou si l'onglet "panne" est vide, retourne un tableau vide [].`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview', 
        contents: finalPrompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                rame: { type: Type.STRING },
                type: { type: Type.STRING },
                description: { type: Type.STRING },
                date: { type: Type.STRING }
              },
              required: ["rame", "type", "description", "date"],
              propertyOrdering: ["rame", "type", "description", "date"]
            }
          }
        },
      });

      // Trimming response text before parsing as per guidelines
      return JSON.parse(response.text?.trim() || "[]");
    } catch (error) {
      console.error("Gemini Maintenance Error:", error);
      throw error;
    }
  }
};
