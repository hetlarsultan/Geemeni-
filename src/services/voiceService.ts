import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export type Dialect = 'syrian' | 'egyptian' | 'bedouin' | 'standard';
export type VoiceProfile = 'male' | 'female' | 'sheikh' | 'adult_woman';

export interface VisemeFrame {
  time: number;
  value: number;
  viseme: string;
}

export interface VoiceResult {
  audioUrl: string;
  visemes: VisemeFrame[];
}

export async function generateLipSyncVoice(
  text: string, 
  dialect: Dialect, 
  voice: VoiceProfile
): Promise<VoiceResult> {
  // 1. Convert text to phonons/visemes using Gemini
  const prompt = `Convert the following Arabic text into a sequence of visemes (lip-sync frames) for a character speaking in ${dialect} dialect. 
  Text: "${text}"
  Return a JSON array of objects with "time" (ms) and "viseme" (one of: sil, AE, AH, AA, IH, IY, ER, EH, OW, UH, UW, f, t, s, m, l, r).
  Provide roughly 8-12 frames per second based on natural speech speed.`;

  let visemes: VisemeFrame[] = [];
  try {
    const result = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              time: { type: Type.NUMBER },
              viseme: { type: Type.STRING },
              value: { type: Type.NUMBER }
            },
            required: ["time", "viseme"]
          }
        }
      }
    });
    visemes = JSON.parse(result.text || "[]");
  } catch (error) {
    console.error("Viseme generation error:", error);
    // Fallback visemes
    visemes = text.split('').map((_, i) => ({ time: i * 150, viseme: 'AH', value: 0.5 }));
  }

  // 2. Generate Audio using Web Speech API (Browser side)
  // Note: We can't actually get the audio as a URL from Web Speech easily without complex recording.
  // Instead, we will use a dummy URL but trigger the speech in the UI.
  // In a production app, we'd use a real TTS API like Google Text-to-Speech.
  
  return {
    audioUrl: "", // We'll trigger live speech
    visemes
  };
}

export const DIALECTS: { id: Dialect, label: string, desc: string }[] = [
  { id: 'syrian', label: 'Syrian', desc: 'Levantine warmth and melody' },
  { id: 'egyptian', label: 'Egyptian', desc: 'Energetic and rhythmic' },
  { id: 'bedouin', label: 'Bedouin', desc: 'Traditional desert dialect' },
  { id: 'standard', label: 'Standard', desc: 'Formal Arabic (Fusha)' },
];

export const VOICE_PROFILES: { id: VoiceProfile, label: string, desc: string }[] = [
  { id: 'male', label: 'Deep Male', desc: 'Strong and deep tone' },
  { id: 'female', label: 'Soft Female', desc: 'Gentle and clear' },
  { id: 'sheikh', label: 'Elderly Sheikh', desc: 'Wise and resonant' },
  { id: 'adult_woman', label: 'Mature Woman', desc: 'Professional and calm' },
];
