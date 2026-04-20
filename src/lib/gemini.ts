import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface OptimizedPrompt {
  shotType: string;
  lighting: string;
  motion: string;
  optimizedPrompt: string;
}

export async function optimizePrompt(userPrompt: string, modelType: string): Promise<OptimizedPrompt> {
  const systemInstruction = `You are a world-class AI Video Prompt Engineer. 
Your goal is to take a raw user idea or script and transform it into a highly detailed, cinematic, and technical prompt for AI generation models (${modelType}).
Follow these rules:
1. **EXTENDED DURATION**: You now support up to 15 minutes of continuous cinematic content for scripts. Breakdown long scripts into granular, scene-specific prompts to maximize quality.
2. Identify the best Shot Type or Framing for each sequence.
3. Define technical lighting and atmosphere.
4. Specify camera motion or animated physics.
5. **ENVIRONMENT SYNTHESIS**: Create a perfectly suited, detailed, and animated environment (e.g., 'A rainy cyberpunk alley with neon reflections pulsing in the puddles').
6. **CHARACTER CONSISTENCY**: Define a specific character with consistent physical traits (e.g., 'Elara: silver hair, cybernetic eye, leather jacket') and ensure they appear across all scenes.
7. Combine everything into a dense, descriptive prompt.

Return the response as JSON.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: userPrompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          shotType: { type: Type.STRING },
          lighting: { type: Type.STRING },
          motion: { type: Type.STRING },
          optimizedPrompt: { type: Type.STRING },
        },
        required: ["shotType", "lighting", "motion", "optimizedPrompt"],
      },
    },
  });

  return JSON.parse(response.text || "{}") as OptimizedPrompt;
}

export async function scriptToPrompts(script: string, modelType: string): Promise<OptimizedPrompt[]> {
  const systemInstruction = `You are a professional Screenwriter and AI Video Strategist.
Take the following raw script and break it down into multiple "scenes" (max 3).
For each scene, generate a world-class cinematic prompt for ${modelType}.
Focus on maintaining Character Consistency across all scenes. Use specific physical descriptors.

Return the response as a JSON array of objects.`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: script,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            shotType: { type: Type.STRING },
            lighting: { type: Type.STRING },
            motion: { type: Type.STRING },
            optimizedPrompt: { type: Type.STRING },
          },
          required: ["shotType", "lighting", "motion", "optimizedPrompt"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]") as OptimizedPrompt[];
}
