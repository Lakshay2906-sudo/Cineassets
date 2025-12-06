import React, { useState, useEffect } from 'react';
import { Wand2, Download, Loader2, Sparkles, Image as ImageIcon, Trash2 } from 'lucide-react';
import { generateImage } from '../../services/geminiService';
import { StorageService } from '../../services/storageService';
import { GeneratedAsset } from '../../types';

export const ImageGenView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<GeneratedAsset[]>([]);
  
  // Load from Async Storage
  useEffect(() => {
    const loadImages = async () => {
      const images = await StorageService.getImages();
      setGeneratedImages(images);
    };
    loadImages();
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    try {
        const asset = await generateImage(prompt);
        // Optimistic UI update
        setGeneratedImages(prev => [asset, ...prev]);
        // Save to DB
        await StorageService.saveImage(asset);
        
        setPrompt(''); 
    } catch (error) {
        alert("Failed to generate image. Please try again.");
    } finally {
        setIsGenerating(false);
    }
  };

  const handleClear = async () => {
      if(confirm('Clear history?')) {
          await StorageService.clearImages();
          setGeneratedImages([]);
      }
  }

  return (
    <div className="h-full flex flex-col gap-6">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-500/10 rounded-lg">
                <Sparkles className="w-5 h-5 text-purple-400" />
            </div>
            <div>
                <h2 className="text-xl font-bold">AI Background Generator</h2>
                <p className="text-sm text-gray-400">Create custom environments or textures for your video.</p>
            </div>
        </div>

        <div className="space-y-4">
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the image you want (e.g., 'Cyberpunk city street at night with neon signs, cinematic lighting, 4k')"
                className="w-full h-32 bg-gray-950 border border-gray-700 rounded-xl p-4 text-gray-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none placeholder-gray-600"
            />
            
            <div className="flex justify-end">
                <button
                    onClick={handleGenerate}
                    disabled={isGenerating || !prompt.trim()}
                    className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-lg font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    {isGenerating ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Dreaming...
                        </>
                    ) : (
                        <>
                            <Wand2 className="w-4 h-4" />
                            Generate Image
                        </>
                    )}
                </button>
            </div>
        </div>
      </div>

      {/* Gallery */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-gray-500" />
                Recent Generations
            </h3>
            {generatedImages.length > 0 && (
                <button onClick={handleClear} className="text-xs text-gray-500 hover:text-red-400 flex items-center gap-1">
                    <Trash2 className="w-3 h-3" /> Clear
                </button>
            )}
        </div>
        
        {generatedImages.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-gray-800 rounded-xl">
                <p className="text-gray-600">No images generated yet.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                {generatedImages.map((asset) => (
                    <div key={asset.id} className="group relative bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-700">
                        <img 
                            src={asset.data} 
                            alt={asset.prompt} 
                            className="w-full aspect-video object-cover"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                             <a 
                                href={asset.data} 
                                download={`cineasset-${asset.id}.png`}
                                className="p-3 bg-white text-gray-900 rounded-full hover:bg-gray-200 transition-colors"
                                title="Download"
                            >
                                <Download className="w-5 h-5" />
                            </a>
                        </div>
                        <div className="p-3">
                            <p className="text-xs text-gray-400 line-clamp-1">{asset.prompt}</p>
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};