import { GoogleGenAI, Modality } from "@google/genai";
import { SearchResult, GeneratedAsset } from "../types";

// NOTE: In a production extension, API_KEY would come from secure storage or user input
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to handle Free Tier rate limits nicely
const handleGenAIError = (error: any, context: string) => {
    const msg = error.message || '';
    if (msg.includes('429') || msg.includes('quota') || msg.includes('Too Many Requests')) {
        console.warn(`Rate limit hit for ${context}`);
        throw new Error(`Free Tier limit reached for ${context}. Please wait 30-60 seconds and try again.`);
    }
    console.error(`${context} Error:`, error);
    throw new Error(`Failed to ${context}. check console for details.`);
}

// --- HELPER: ADD WAV HEADER ---
// Gemini returns raw PCM data. We must add a header so browsers/players recognize it as a .wav file.
const addWavHeader = (base64PCM: string): string => {
    const raw = atob(base64PCM);
    const rawLength = raw.length;
    const arrayBuffer = new ArrayBuffer(44 + rawLength);
    const view = new DataView(arrayBuffer);

    const sampleRate = 24000; // Gemini TTS standard sample rate
    const channels = 1;       // Mono
    const bitsPerSample = 16; // 16-bit audio

    const writeString = (view: DataView, offset: number, string: string) => {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    };

    // RIFF identifier
    writeString(view, 0, 'RIFF');
    // file length
    view.setUint32(4, 36 + rawLength, true);
    // RIFF type
    writeString(view, 8, 'WAVE');
    // format chunk identifier
    writeString(view, 12, 'fmt ');
    // format chunk length
    view.setUint32(16, 16, true);
    // sample format (1 = PCM)
    view.setUint16(20, 1, true);
    // channel count
    view.setUint16(22, channels, true);
    // sample rate
    view.setUint32(24, sampleRate, true);
    // byte rate (sampleRate * channels * bitsPerSample / 8)
    view.setUint32(28, sampleRate * channels * bitsPerSample / 8, true);
    // block align (channels * bitsPerSample / 8)
    view.setUint16(32, channels * bitsPerSample / 8, true);
    // bits per sample
    view.setUint16(34, bitsPerSample, true);
    // data chunk identifier
    writeString(view, 36, 'data');
    // data chunk length
    view.setUint32(40, rawLength, true);

    // Write the PCM samples
    const uint8 = new Uint8Array(arrayBuffer);
    for (let i = 0; i < rawLength; i++) {
        uint8[44 + i] = raw.charCodeAt(i);
    }

    // Convert back to Base64 (Handling large strings in chunks to avoid stack overflow)
    let binary = '';
    const len = uint8.byteLength;
    const chunk = 0x8000; // 32KB chunks
    for (let i = 0; i < len; i += chunk) {
        // @ts-ignore - apply accepts typed arrays in modern browsers, but TS might complain
        binary += String.fromCharCode.apply(null, uint8.subarray(i, i + chunk));
    }
    return btoa(binary);
};

// --- SEARCH ASSETS (Grounding) ---
export const searchWebAssets = async (query: string, type: 'video' | 'audio' = 'video'): Promise<SearchResult[]> => {
  try {
    let prompt = "";
    
    if (type === 'video') {
        prompt = `Find high-quality, free-to-use green screen footage or stock video for: "${query}". Return a list of specific, direct URLs to download or view these assets. Prioritize reputable stock sites.`;
    } else {
        // For audio, we explicitly ask for filetypes to try and get direct playable links
        prompt = `Find free-to-use audio files for: "${query}". Prefer direct download links ending in .mp3 or .wav. Search query: "${query} filetype:mp3 OR filetype:wav".`;
    }
    
    // Gemini 2.5 Flash is efficient for Search Grounding (Works well with Free Key)
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const results: SearchResult[] = [];

    chunks.forEach((chunk) => {
      if (chunk.web?.uri) {
        results.push({
          title: chunk.web.title || "Web Result",
          url: chunk.web.uri,
          source: "Google Search",
        });
      }
    });

    return results.filter((v, i, a) => a.findIndex(t => (t.url === v.url)) === i);

  } catch (error) {
    handleGenAIError(error, "search assets");
    return []; // Unreachable due to throw, but keeps TS happy
  }
};

// --- GENERATE IMAGE ---
export const generateImage = async (prompt: string): Promise<GeneratedAsset> => {
  try {
    // Gemini 2.5 Flash Image is optimized for speed and works with Free Key
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
            aspectRatio: "16:9",
        }
      }
    });

    let imageBase64 = "";
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            imageBase64 = part.inlineData.data;
            break;
        }
    }

    if (!imageBase64) throw new Error("No image data received.");

    return {
      id: crypto.randomUUID(),
      type: 'image',
      data: `data:image/png;base64,${imageBase64}`,
      prompt: prompt,
      createdAt: Date.now(),
    };
  } catch (error) {
    handleGenAIError(error, "generate image");
    throw error;
  }
};

// --- GENERATE SPEECH (TTS) ---
export const generateVoiceover = async (text: string, voiceName: string): Promise<GeneratedAsset> => {
    try {
        // TTS works great with Free Key
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voiceName },
                    },
                },
            },
        });

        const base64PCM = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (!base64PCM) throw new Error("No audio data received.");

        // FIX: Wrap raw PCM in WAV container so it's downloadable and playable
        const base64Wav = addWavHeader(base64PCM);

        return {
            id: crypto.randomUUID(),
            type: 'audio',
            data: `data:audio/wav;base64,${base64Wav}`,
            prompt: text.substring(0, 30) + "...",
            createdAt: Date.now(),
        };

    } catch (error) {
        handleGenAIError(error, "generate voiceover");
        throw error;
    }
}

// --- GENERATE SOUND EFFECT (Native Audio) ---
export const generateSoundEffect = async (prompt: string): Promise<GeneratedAsset> => {
    try {
        // Using native audio model to generate sound effects
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-native-audio-preview-09-2025",
            contents: [{ parts: [{ text: `Generate a high quality sound effect for: ${prompt}` }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                systemInstruction: "You are a professional sound effects generator. Generate ONLY the requested sound effect. Do not speak. Do not add background noise unless requested."
            },
        });

        const base64PCM = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

        if (!base64PCM) throw new Error("No audio data received.");

        const base64Wav = addWavHeader(base64PCM);

        return {
            id: crypto.randomUUID(),
            type: 'audio',
            data: `data:audio/wav;base64,${base64Wav}`,
            prompt: prompt,
            createdAt: Date.now(),
        };

    } catch (error) {
        handleGenAIError(error, "generate sound effect");
        throw error;
    }
}

// --- GENERATE VIDEO (Veo) ---
export const generateVideo = async (prompt: string): Promise<GeneratedAsset> => {
    try {
        // Create a new instance to ensure we use the latest key if it was just selected
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        let operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
                resolution: '1080p', 
                aspectRatio: '16:9' 
            }
        });

        // Poll for completion
        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 5000));
            operation = await ai.operations.getVideosOperation({operation: operation});
        }

        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!videoUri) throw new Error("No video URI received.");

        // Fetch the actual video data using the API key
        const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
        if (!response.ok) throw new Error("Failed to download generated video.");
        
        const blob = await response.blob();
        
        // Convert to Base64
        const base64Video = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });

        return {
            id: crypto.randomUUID(),
            type: 'video',
            data: base64Video,
            prompt: prompt,
            createdAt: Date.now(),
        };

    } catch (error) {
         handleGenAIError(error, "generate video");
         throw error;
    }
}