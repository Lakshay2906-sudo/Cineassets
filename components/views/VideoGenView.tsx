import React, { useState, useEffect } from 'react';
import { Film, Loader2, Play, Download, AlertCircle, Trash2, Info } from 'lucide-react';
import { generateVideo } from '../../services/geminiService';
import { StorageService } from '../../services/storageService';
import { GeneratedAsset } from '../../types';

export const VideoGenView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideos, setGeneratedVideos] = useState<GeneratedAsset[]>([]);
  const [keyError, setKeyError] = useState(false);

  // Load history on mount
  useEffect(() => {
    const loadVideos = async () => {
        const videos = await StorageService.getVideos();
        setGeneratedVideos(videos);
    };
    loadVideos();
  }, []);

  const handleGenerate = async () => {
    // Check for API Key selection (Veo requirement)
    if (window.aistudio && await window.aistudio.hasSelectedApiKey() === false) {
        try {
            await window.aistudio.openSelectKey();
        } catch (e) {
            setKeyError(true);
            return;
        }
    }

    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setKeyError(false);
    
    try {
        const asset = await generateVideo(prompt);
        // Optimistic UI
        setGeneratedVideos(prev => [asset, ...prev]);
        // Save to DB
        await StorageService.saveVideo(asset);
        
        setPrompt(''); 
    } catch (error: any) {
        if (error.message && error.message.includes("Requested entity was not found")) {
            setKeyError(true);
        } else {
            console.error(error);
            alert(error.message || "Failed to generate video.");
        }
    } finally {
        setIsGenerating(false);
    }
  };

  const handleKeySelect = async () => {
      if(window.aistudio) {
          await window.aistudio.openSelectKey();
          setKeyError(false);
      }
  }

  const handleClear = async () => {
    if(confirm('Clear video history?')) {
        await StorageService.clearVideos();
        setGeneratedVideos([]);
    }
  }

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        {/* Background decorative gradient */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-pink-500/10 rounded-lg">
                <Film className="w-5 h-5 text-pink-400" />
            </div>
            <div>
                <h2 className="text-xl font-bold">Generative Video (Veo)</h2>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold bg-pink-500/20 text-pink-300 px-2 py-0.5 rounded">PRO</span>
                    <p className="text-sm text-gray-400">Generate 1080p clips from text descriptions.</p>
                </div>
            </div>
        </div>

        {/* Free Key Info Notice */}
        <div className="bg-gray-950/50 border border-gray-800 p-3 rounded-lg mb-4 flex gap-3">
             <Info className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
             <p className="text-xs text-gray-400">
                <strong className="text-gray-300">Note:</strong> Veo models usually require a paid API key. 
                If you are using a Free Key, this feature may not work. All other tools (Images, Voiceover) work freely.
             </p>
        </div>

        {keyError && (
             <div className="mb-4 bg-red-900/20 border border-red-800 p-4 rounded-lg flex items-center justify-between animate-fade-in">
                <div className="flex items-center gap-2 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>Veo authentication failed. You may need to select a paid project key.</span>
                </div>
                <button 
                    onClick={handleKeySelect}
                    className="text-xs bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-md transition-colors"
                >
                    Select Key
                </button>
             </div>
        )}

        <div className="space-y-4 relative z-10">
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the video (e.g., 'A cinematic drone shot of a futuristic cyberpunk city with neon lights and flying cars, 4k, realistic')"
                className="w-full h-24 bg-gray-950 border border-gray-700 rounded-xl p-4 text-gray-100 focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none resize-none placeholder-gray-600"
            />
            
            <div className="flex justify-between items-center">
                <span className="text-xs text-gray-500">Generates ~5s clip. Takes 1-2 mins.</span>
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    className="bg-pink-600 hover:bg-pink-500 text-white px-8 py-3 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-pink-600/20"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Rendering...
                        </>
                    ) : (
                        <>
                            <Film className="w-4 h-4" />
                            Generate Video
                        </>
                    )}
                </button>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <Film className="w-5 h-5 text-gray-500" />
                Generated Clips
            </h3>
            {generatedVideos.length > 0 && (
                <button onClick={handleClear} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1">
                    <Trash2 className="w-3 h-3" /> Clear
                </button>
            )}
        </div>
        
        {generatedVideos.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-800 rounded-xl">
                <p className="text-gray-600">No videos generated yet.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                {generatedVideos.map((asset) => (
                    <div key={asset.id} className="bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700 flex flex-col">
                        <video 
                            src={asset.data} 
                            controls
                            className="w-full aspect-video object-cover bg-black"
                            loop
                        />
                        <div className="p-4 flex items-center justify-between">
                            <p className="text-xs text-gray-400 line-clamp-2 flex-1 mr-4">{asset.prompt}</p>
                             <a 
                                href={asset.data} 
                                target="_blank"
                                rel="noreferrer"
                                className="p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                                title="Download"
                            >
                                <Download className="w-4 h-4" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};