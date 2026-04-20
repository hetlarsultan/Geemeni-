export type VideoModel = 'Sora 2' | 'Kling v1.5' | 'Veo 3.1' | 'Luma Dream Machine' | 'Runway Gen-3' | 'Midjourney v6' | 'DALL-E 3' | 'ElevenLabs Alpha';

export type MediaType = 'video' | 'image' | 'audio';

export interface ShotConfig {
  shotType: string;
  motion: string;
  lighting: string;
  style: string;
  fps: number;
  aspectRatio: '16:9' | '9:16' | '1:1';
}

export interface Generation {
  id: string;
  type: MediaType;
  timestamp: number;
  prompt: string;
  model: string;
  config: ShotConfig;
  status: 'generating' | 'completed' | 'failed';
  previewUrl?: string;
}
