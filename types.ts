export enum ViewType {
  DASHBOARD = 'DASHBOARD',
  GREEN_SCREEN = 'GREEN_SCREEN',
  IMAGE_GEN = 'IMAGE_GEN',
  MUSIC_FX = 'MUSIC_FX',
  VOICEOVER = 'VOICEOVER'
}

export interface SearchResult {
  title: string;
  url: string;
  source: string;
  snippet?: string;
}

export interface GeneratedAsset {
  id: string;
  type: 'image' | 'audio' | 'video';
  data: string; // Base64 or URL
  prompt: string;
  createdAt: number;
}

export interface VoiceConfig {
  name: string;
  gender: 'Male' | 'Female';
  style: string;
}

export const AVAILABLE_VOICES: VoiceConfig[] = [
  { name: 'Kore', gender: 'Female', style: 'Calm' },
  { name: 'Puck', gender: 'Male', style: 'Energetic' },
  { name: 'Fenrir', gender: 'Male', style: 'Deep' },
  { name: 'Aoede', gender: 'Female', style: 'Soft' },
];