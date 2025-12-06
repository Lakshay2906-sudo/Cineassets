import { GeneratedAsset } from "../types";
import { dbService, STORES } from "./indexedDB";

// Storage Service now acts as an async bridge to IndexedDB
// This allows storage of large video/audio blobs that would crash LocalStorage
export const StorageService = {
  // --- IMAGES ---
  saveImage: async (asset: GeneratedAsset) => {
    await dbService.add(STORES.IMAGES, asset);
  },
  getImages: async (): Promise<GeneratedAsset[]> => {
    return await dbService.getAll(STORES.IMAGES);
  },
  clearImages: async () => {
    await dbService.clear(STORES.IMAGES);
  },
  
  // --- AUDIO (Voiceover) ---
  saveAudio: async (asset: GeneratedAsset) => {
    await dbService.add(STORES.AUDIO, asset);
  },
  getAudio: async (): Promise<GeneratedAsset[]> => {
    return await dbService.getAll(STORES.AUDIO);
  },
  clearAudio: async () => {
    await dbService.clear(STORES.AUDIO);
  },

  // --- GREEN SCREEN ---
  saveGreenScreen: async (asset: GeneratedAsset) => {
    await dbService.add(STORES.GREEN_SCREEN, asset);
  },
  getGreenScreens: async (): Promise<GeneratedAsset[]> => {
    return await dbService.getAll(STORES.GREEN_SCREEN);
  },
  deleteGreenScreen: async (id: string) => {
    await dbService.delete(STORES.GREEN_SCREEN, id);
  },

  // --- MUSIC & SFX ---
  saveMusicFx: async (asset: GeneratedAsset) => {
    await dbService.add(STORES.MUSIC_FX, asset);
  },
  getMusicFx: async (): Promise<GeneratedAsset[]> => {
    return await dbService.getAll(STORES.MUSIC_FX);
  },
  deleteMusicFx: async (id: string) => {
    await dbService.delete(STORES.MUSIC_FX, id);
  },

  // --- VIDEOS ---
  saveVideo: async (asset: GeneratedAsset) => {
    await dbService.add(STORES.VIDEOS, asset);
  },
  getVideos: async (): Promise<GeneratedAsset[]> => {
    return await dbService.getAll(STORES.VIDEOS);
  },
  clearVideos: async () => {
    await dbService.clear(STORES.VIDEOS);
  },
};