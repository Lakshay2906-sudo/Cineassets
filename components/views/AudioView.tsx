import React, { useState, useEffect } from 'react';
import { Mic, Loader2, Music, Trash2, Download } from 'lucide-react';
import { generateVoiceover } from '../../services/geminiService';
import { StorageService } from '../../services/storageService';
import { GeneratedAsset, AVAILABLE_VOICES, VoiceConfig } from '../../types';

export const AudioView: React.FC = () => {
  const [text, setText] = useState('');
  const [selectedVoice, setSelectedVoice] = useState<VoiceConfig>(AVAILABLE_VOICES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioAssets, setAudioAssets] = useState<GeneratedAsset[]>([]);

  // Load history
  useEffect(() => {
    const loadAudio = async () => {
        const audio = await StorageService.getAudio();
        setAudioAssets(audio);
    };
    loadAudio();
  }, []);

  const handleGenerate = async () => {
    if (!text.trim()) return;

    setIsGenerating(true);
    try {
        const asset = await generateVoiceover(text, selectedVoice.name);
        setAudioAssets(prev => [asset, ...prev]);
        await StorageService.saveAudio(asset);
        
        setText('');
    } catch (error) {
        alert("Failed to generate audio.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleClear = async () => {
      if(confirm('Clear audio history?')) {
          await StorageService.clearAudio();
          setAudioAssets([]);
      }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
        {/* Left Panel: Generator */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                    <Mic className="w-5 h-5 text-red-500" />
                    AI Narrator
                </h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Select Voice</label>
                        <div className="grid grid-cols-2 gap-2">
                            {AVAILABLE_VOICES.map((voice) => (
                                <button
                                    key={voice.name}
                                    onClick={() => setSelectedVoice(voice)}
                                    className={`p-3 rounded-lg border text-left transition-all ${
                                        selectedVoice.name === voice.name 
                                        ? 'bg-primary-600/20 border-primary-500 text-primary-400' 
                                        : 'bg-gray-950 border-gray-700 text-gray-400 hover:border-gray-600'
                                    }`}
                                >
                                    <div className="font-medium text-sm">{voice.name}</div>
                                    <div className="text-[10px] opacity-70">{voice.gender} • {voice.style}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">Script</label>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Enter your script here..."
                            className="w-full h-40 bg-gray-950 border border-gray-700 rounded-xl p-4 text-sm text-gray-100 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none placeholder-gray-600"
                        />
                    </div>

                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating || !text.trim()}
                        className="w-full bg-red-600 hover:bg-red-500 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                    >
                        {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Music className="w-5 h-5" />}
                        Generate Voiceover
                    </button>
                </div>
            </div>
        </div>

        {/* Right Panel: Library */}
        <div className="lg:col-span-2">
             <div className="bg-gray-900/50 rounded-2xl border border-gray-800 h-full flex flex-col">
                <div className="p-6 border-b border-gray-800 flex items-center justify-between">
                    <h3 className="font-semibold text-lg">Audio Library</h3>
                    {audioAssets.length > 0 && (
                        <button onClick={handleClear} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1">
                            <Trash2 className="w-3 h-3" /> Clear
                        </button>
                    )}
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {audioAssets.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-gray-500">
                            <Music className="w-12 h-12 mb-4 opacity-20" />
                            <p>Generated audio clips will appear here</p>
                        </div>
                    ) : (
                        audioAssets.map((asset) => (
                            <div key={asset.id} className="bg-gray-800 rounded-xl p-4 group hover:bg-gray-750 transition-colors border border-gray-700">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <p className="text-sm font-medium text-gray-200 line-clamp-1">{asset.prompt}</p>
                                        <p className="text-xs text-gray-500">{new Date(asset.createdAt).toLocaleTimeString()} • {selectedVoice.name}</p>
                                    </div>
                                    <a 
                                        href={asset.data}
                                        download={`voiceover-${asset.id}.wav`}
                                        className="p-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-gray-300 hover:text-white transition-colors flex items-center gap-2 text-xs"
                                        title="Download WAV"
                                    >
                                        <Download className="w-4 h-4" /> Download
                                    </a>
                                </div>
                                {/* Native HTML5 Audio Player for better preview control */}
                                <audio 
                                    controls 
                                    className="w-full h-8" 
                                    src={asset.data} 
                                    preload="metadata"
                                />
                            </div>
                        ))
                    )}
                </div>
             </div>
        </div>
    </div>
  );
};