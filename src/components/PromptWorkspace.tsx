import React, { useState, useEffect } from 'react';
import { Sparkles, Send, Box, Clipboard, Wand2, History, Trash2, Loader2, X, Copy, ArrowRight, Film, Download, Eye, Smartphone, Cloud, CloudOff, Mic2, Globe, Mountain, Image as ImageIcon, Music, BarChart3, UserCheck, Layers, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { optimizePrompt, scriptToPrompts, OptimizedPrompt } from '../lib/gemini';
import { VideoModel, Generation, ShotConfig, MediaType } from '../types';
import { loadFFmpeg } from '../services/ffmpegService';

interface WorkspaceProps {
  model: VideoModel;
  config: ShotConfig;
}

export default function PromptWorkspace({ model, config }: WorkspaceProps) {
  const [prompt, setPrompt] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [ffmpegStatus, setFfmpegStatus] = useState<'loading' | 'ready' | 'idle'>('idle');
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [activeTab, setActiveTab] = useState<'prompt' | 'script'>('prompt');
  const [mediaType, setMediaType] = useState<MediaType>('video');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [apkProgress, setApkProgress] = useState<number | null>(null);
  const [apkStage, setApkStage] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);
  const [promptHistory, setPromptHistory] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('studio_prompt_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const initFFmpeg = async () => {
      setFfmpegStatus('loading');
      try {
        await loadFFmpeg();
        setFfmpegStatus('ready');
      } catch (err) {
        console.error('FFmpeg Load Error:', err);
        setFfmpegStatus('idle');
      }
    };
    initFFmpeg();
  }, []);

  const addToHistory = (p: string) => {
    if (!p.trim()) return;
    setPromptHistory(prev => {
      const filtered = prev.filter(item => item !== p);
      const newHistory = [p, ...filtered].slice(0, 50);
      localStorage.setItem('studio_prompt_history', JSON.stringify(newHistory));
      return newHistory;
    });
  };

  const clearHistory = () => {
    setPromptHistory([]);
    localStorage.removeItem('studio_prompt_history');
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    addToHistory(prompt);
    setIsGenerating(true);
    
    const newGen: Generation = {
      id: Math.random().toString(36).substr(2, 9),
      type: mediaType,
      timestamp: Date.now(),
      prompt,
      model: mediaType === 'video' ? model : mediaType === 'image' ? 'Midjourney v6' : 'ElevenLabs Alpha',
      config: { ...config },
      status: 'generating',
    };

    setGenerations([newGen, ...generations]);
    
    setTimeout(() => {
      if (mediaType === 'video') {
         setIsMerging(true);
         setTimeout(() => {
            setGenerations(prev => 
              prev.map(g => g.id === newGen.id ? { ...g, status: 'completed' as const } : g)
            );
            setIsGenerating(false);
            setIsMerging(false);
         }, 3000);
      } else {
         setGenerations(prev => 
            prev.map(g => g.id === newGen.id ? { ...g, status: 'completed' as const } : g)
         );
         setIsGenerating(false);
      }
    }, mediaType === 'audio' ? 2000 : 5000);
  };

  const startApkBuild = () => {
    // This simulates the native Android build preparation using Capacitor
    setApkProgress(0);
    const stages = [
      'Init_Capacitor',
      'Syncing_Assets',
      'Gradle_Config',
      'WASM_Binding',
      'Finalizing_APK'
    ];
    
    setApkStage(stages[0]);
    const interval = setInterval(() => {
      setApkProgress(prev => {
        if (prev === null || prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setApkProgress(null);
            setApkStage('');
          }, 3000);
          return 100;
        }
        
        const nextProgress = prev + 1;
        const stageIndex = Math.min(Math.floor(nextProgress / 20), stages.length - 1);
        setApkStage(stages[stageIndex]);
        return nextProgress;
      });
    }, 100);
  };

  const handleAIAction = async () => {
    if (!prompt.trim()) return;
    setIsOptimizing(true);
    try {
      if (activeTab === 'prompt') {
        const result = await optimizePrompt(prompt, model);
        setPrompt(result.optimizedPrompt);
        addToHistory(result.optimizedPrompt);
      } else {
        const scenes = await scriptToPrompts(prompt, model);
        if (scenes.length > 0) {
          setPrompt(scenes[0].optimizedPrompt);
          addToHistory(scenes[0].optimizedPrompt);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsOptimizing(false);
    }
  };

  const [activeRender, setActiveRender] = useState<Generation | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  React.useEffect(() => {
    const updateStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', updateStatus);
    window.addEventListener('offline', updateStatus);
    return () => {
      window.removeEventListener('online', updateStatus);
      window.removeEventListener('offline', updateStatus);
    };
  }, []);

  const currentView = activeRender || generations.find(g => g.status === 'generating') || generations[0];

  return (
    <>
      {/* Main Viewport - Bento Card - Row 1-4, Col 1-8 */}
      <section className="col-start-1 col-span-8 row-start-1 row-span-4 bento-card relative overflow-hidden group/main">
        <div className="flex justify-between items-center p-4 bg-zinc-900/80 absolute top-0 w-full border-b border-zinc-800/50 backdrop-blur-md z-20">
          <div className="text-[10px] uppercase tracking-[0.2em] font-black text-zinc-500 flex items-center gap-2">
            <Box className="w-3.5 h-3.5 text-blue-500" />
            {currentView ? `VIEWPORT / TASK_${currentView.id.toUpperCase()}` : 'VIEWPORT / STANDBY'}
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[8px] font-bold uppercase transition-colors ${isOffline ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'}`}>
               {isOffline ? <CloudOff className="w-2.5 h-2.5" /> : <Cloud className="w-2.5 h-2.5" />}
               {isOffline ? 'Local Mode' : 'Cloud Sync'}
            </div>
            {(currentView?.status === 'generating' || isMerging) && (
              <div className="text-[10px] px-2 py-0.5 bg-blue-600/20 text-blue-400 border border-blue-600/30 rounded font-mono font-bold tracking-tighter flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping" />
                {isMerging ? 'MERGING_AUDIO_LAYERS' : 'RENDERING_CINEMATICS'}
              </div>
            )}
          </div>
        </div>

        <div className="flex-grow flex items-center justify-center bg-black">
          {currentView ? (
            <div className="w-full h-full relative overflow-hidden flex items-center justify-center">
               {currentView.type === 'audio' ? (
                  <div className="flex flex-col items-center gap-6 p-12 w-full max-w-md">
                     <div className="relative group/sound cursor-pointer">
                        <Music className="w-24 h-24 text-blue-500 animate-pulse" />
                        <div className="absolute inset-0 bg-blue-500/10 rounded-full blur-2xl animate-pulse" />
                     </div>
                     <div className="w-full space-y-4">
                        <div className="h-24 bento-inner bg-black/40 flex items-center justify-center p-4 gap-1">
                           {[...Array(24)].map((_, i) => (
                             <motion.div
                               key={i}
                               initial={{ height: 4 }}
                               animate={{ height: [4, Math.random() * 64 + 4, 4] }}
                               transition={{ duration: 0.5 + Math.random(), repeat: Infinity }}
                               className="w-1.5 bg-blue-500/60 rounded-full"
                             />
                           ))}
                        </div>
                        <div className="flex justify-between items-center px-2">
                           <span className="text-[8px] font-mono text-blue-400">00:00</span>
                           <span className="text-[8px] font-mono text-zinc-600 uppercase tracking-tighter">Text_To_Sound: ElevenLabs_Alpha</span>
                           <span className="text-[8px] font-mono text-blue-400">00:15</span>
                        </div>
                     </div>
                  </div>
                ) : (
                  <div className="relative w-full h-full">
                     <img 
                       src={currentView.type === 'image' ? `https://picsum.photos/seed/${currentView.id}/1280/720` : "https://picsum.photos/seed/cyberpunk/1280/720"} 
                       className={`w-full h-full object-cover transition-all duration-1000 ${currentView.status === 'generating' ? 'brightness-50 blur-sm scale-105 grayscale' : 'brightness-90 hover:brightness-105'}`}
                       alt="Preview"
                       referrerPolicy="no-referrer"
                     />
                     {currentView.type === 'image' && currentView.status === 'completed' && (
                        <div className="absolute bottom-4 left-4 p-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/5 flex items-center gap-3">
                           <div className="w-8 h-8 rounded-lg bg-blue-600/20 flex items-center justify-center">
                              <ImageIcon className="w-4 h-4 text-blue-500" />
                           </div>
                           <div>
                              <div className="text-[9px] font-black text-white uppercase">TEXT_TO_IMAGE</div>
                              <div className="text-[7px] text-zinc-400 uppercase tracking-widest">MIDJOURNEY_V6_ENGINE</div>
                           </div>
                        </div>
                     )}
                     {currentView.type === 'video' && currentView.status === 'completed' && (
                        <div className="absolute top-4 left-4 p-3 bg-black/60 backdrop-blur-md rounded-xl border border-white/5 flex items-center gap-3">
                           <div className="w-8 h-8 rounded-lg bg-emerald-600/20 flex items-center justify-center">
                              <Film className="w-4 h-4 text-emerald-500" />
                           </div>
                           <div>
                              <div className="text-[9px] font-black text-white uppercase">IMAGE_TO_VIDEO</div>
                              <div className="text-[7px] text-zinc-400 uppercase tracking-widest">ANIMATED_WORLD_ENGINE</div>
                           </div>
                        </div>
                     )}
                  </div>
                )}
               
               {/* Context Overlay Icons */}
               <div className="absolute top-16 right-4 flex flex-col gap-2 opacity-0 group-hover/main:opacity-100 transition-opacity">
                  <div className="flex flex-col gap-1 items-end mb-4 pr-1">
                     <span className="text-[7px] text-blue-500 font-bold uppercase tracking-tighter bg-blue-500/10 px-1 border border-blue-500/20 rounded">Characters_LipSync: Active</span>
                     <div className="flex gap-1 h-3 items-end">
                       {[0.4, 0.7, 0.5, 0.9, 0.6, 0.8, 0.4].map((h, i) => (
                         <div key={i} className="w-0.5 bg-blue-500/60 rounded-full" style={{ height: `${h * 100}%` }} />
                       ))}
                     </div>
                  </div>
                  <button className="w-10 h-10 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-blue-600 transition-all shadow-xl backdrop-blur-md group/icon">
                    <Eye className="w-5 h-5 group-hover/icon:scale-110 transition-transform" />
                  </button>
                  <a 
                    href={currentView.status === 'completed' ? `https://picsum.photos/seed/${currentView.id}/1920/1080` : '#'}
                    download={`generation_${currentView.id}`}
                    className="w-10 h-10 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-white hover:bg-emerald-600 transition-all shadow-xl backdrop-blur-md group/icon"
                  >
                    <Download className="w-5 h-5 group-hover/icon:scale-110 transition-transform" />
                  </a>
               </div>

               {(currentView.status === 'generating' || isMerging) && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/40 backdrop-blur-sm">
                    <div className="relative">
                       <div className="w-16 h-16 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin"></div>
                       {isMerging && (
                          <motion.div 
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute inset-0 flex items-center justify-center"
                          >
                             <Mic2 className="w-6 h-6 text-emerald-500 animate-pulse" />
                          </motion.div>
                       )}
                    </div>
                    <div className="space-y-1 text-center">
                       <p className="text-blue-500 font-mono text-[9px] tracking-[0.4em] uppercase animate-pulse">
                          {isMerging ? 'Merging_Audio_Layers' : 'Processing_VRAM'}
                       </p>
                       <div className="h-1 w-32 bg-blue-900/30 rounded-full overflow-hidden mx-auto">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: isMerging ? '100%' : '70%' }}
                            transition={{ duration: isMerging ? 3 : 5 }}
                            className={`h-full ${isMerging ? 'bg-emerald-500' : 'bg-blue-500'}`}
                          />
                       </div>
                    </div>
                 </div>
               )}
            </div>
          ) : (
            <div className="text-center space-y-4 opacity-5">
               <Wand2 className="w-24 h-24 mx-auto" />
               <p className="text-xs uppercase tracking-[0.5em] font-black">Signal_Waiting</p>
            </div>
          )}
        </div>

        <div className="p-4 bg-zinc-950/90 backdrop-blur-md flex justify-between items-center border-t border-zinc-800 shrink-0">
          <div className="flex space-x-2">
            <button className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">⏪</button>
            <button className="w-16 h-12 rounded-2xl bg-white text-black flex items-center justify-center font-bold hover:scale-105 active:scale-95 transition-all shadow-xl">▶ Play</button>
            <button className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 hover:text-white transition-colors">⏩</button>
          </div>
          <div className="flex-1 max-w-[400px] mx-8 bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-800/50">
            <div className="bg-blue-600 w-[60%] h-full relative">
               <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
            </div>
          </div>
          <div className="flex gap-2">
             <button className="text-[10px] font-mono text-zinc-500 tracking-tighter tabular-nums px-3 py-1 bg-black/40 rounded border border-zinc-800 flex items-center gap-2 hover:bg-zinc-800 hover:text-blue-400 transition-colors group">
               <Eye className="w-3.5 h-3.5 text-blue-500 group-hover:scale-110 transition-transform" />
               Preview
             </button>
             <a 
               href={currentView?.status === 'completed' ? `https://picsum.photos/seed/${currentView.id}/1920/1080` : '#'}
               download={`generation_${currentView?.id}`}
               className="text-[10px] font-mono text-zinc-500 tracking-tighter tabular-nums px-3 py-1 bg-black/40 rounded border border-zinc-800 flex items-center gap-2 hover:bg-zinc-800 hover:text-emerald-400 transition-colors group"
             >
               <Download className="w-3.5 h-3.5 text-emerald-500 group-hover:scale-110 transition-transform" />
               Download
             </a>
             <button 
                onClick={startApkBuild}
                className="text-[10px] font-mono text-zinc-500 tracking-tighter tabular-nums px-3 py-1 bg-black/40 rounded border border-zinc-800 flex items-center gap-2 hover:bg-zinc-800 hover:text-emerald-400 transition-colors group relative overflow-hidden"
             >
               {apkProgress !== null && (
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${apkProgress}%` }}
                    className="absolute inset-0 bg-emerald-500/10"
                  />
               )}
               <Smartphone className={`w-3.5 h-3.5 text-emerald-500 ${apkProgress !== null ? 'animate-bounce' : 'group-hover:scale-110 group-hover:rotate-12 transition-all'}`} />
               {apkProgress !== null ? `${apkStage}_${apkProgress}%` : 'Android_Build'}
             </button>
              <div className="flex items-center gap-2 px-2 py-1 bg-emerald-500/10 rounded border border-emerald-500/20">
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                 <span className="text-[9px] font-black uppercase text-emerald-500 tracking-widest">Extended_Duration_Unlocked</span>
              </div>
              
              <div className={`flex items-center gap-2 px-2 py-1 rounded border transition-all duration-500 ${
                ffmpegStatus === 'ready' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 
                ffmpegStatus === 'loading' ? 'bg-orange-500/10 border-orange-500/20 text-orange-400' :
                'bg-zinc-800 border-zinc-700 text-zinc-500'
              }`}>
                 <Cpu className={`w-3 h-3 ${ffmpegStatus === 'loading' ? 'animate-spin' : ''}`} />
                 <span className="text-[9px] font-black uppercase tracking-widest">
                   {ffmpegStatus === 'ready' ? 'FFmpeg_V12_Local_Core' : ffmpegStatus === 'loading' ? 'Mounting_WASM' : 'FFmpeg_Idle'}
                 </span>
              </div>

              <div className="text-[10px] font-mono text-blue-400 tracking-tighter tabular-nums px-2 py-1 bg-blue-500/10 rounded border border-blue-500/30">00:00 / 15:00</div>
          </div>
        </div>
      </section>

      {/* Character & Camera Module - Bento Card - Row 1-2, Col 9-12 */}
      <section className="col-start-9 col-span-4 row-start-1 row-span-2 bento-card p-4 group/char">
        <h3 className="text-[10px] font-black uppercase text-zinc-500 mb-3 flex items-center justify-between tracking-[0.2em]">
          <span className="flex items-center gap-2">
            <UserCheck className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
            Character_Consistency_Engine
          </span>
          <div className="flex gap-1.5 flex-col items-end">
             <div className="text-[7px] text-emerald-500/80 font-mono tracking-tighter">LOCK_STABLE_98.4%</div>
             <div className="flex gap-0.5">
                {[1, 1, 1, 0.3].map((op, i) => (
                   <div key={i} className="w-1 h-1 bg-emerald-500 rounded-full" style={{ opacity: op }} />
                ))}
             </div>
          </div>
        </h3>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="space-y-3">
            <div className="space-y-1.5">
               <label className="text-[8px] font-black uppercase text-zinc-600 tracking-widest block">Core_Identifier</label>
               <div className="flex items-center space-x-2 p-2 bento-inner bg-blue-600/5 relative overflow-hidden group/prime">
                  <div className="w-12 h-12 bg-zinc-800 rounded-lg border border-blue-500/30 overflow-hidden shrink-0 relative">
                     <img src="https://picsum.photos/seed/elara/120/120" className="w-full h-full object-cover transition-all grayscale-[0.2] group-hover/prime:scale-110 group-hover/prime:grayscale-0" alt="Protagonist" referrerPolicy="no-referrer" />
                     <div className="absolute inset-0 bg-gradient-to-t from-blue-900/40 to-transparent" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-black text-white truncate flex items-center gap-1.5">
                       Elara_Prime 
                       <div className="w-1 h-1 bg-blue-500 rounded-full animate-ping" />
                    </div>
                    <div className="text-[7px] text-blue-500 font-mono font-bold flex flex-col">
                       <span>UID: 0x9f22_77b</span>
                       <span className="text-zinc-600">STABILITY: 0.99z</span>
                    </div>
                  </div>
               </div>
            </div>

            <div className="space-y-1.5">
               <label className="text-[8px] font-black uppercase text-zinc-600 tracking-widest block">DNA_Mapping_Sequence</label>
               <div className="p-2 bento-inner bg-black/40 font-mono text-[7px] text-blue-400 leading-none break-all space-y-1 overflow-hidden">
                  <div className="flex gap-0.5">
                     {Array.from({ length: 24 }).map((_, i) => (
                        <motion.div 
                          key={i}
                          animate={{ height: [4, 12, 4] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
                          className={`w-0.5 rounded-full ${i % 3 === 0 ? 'bg-blue-500' : 'bg-zinc-800'}`}
                        />
                     ))}
                  </div>
                  <div className="font-bold opacity-30 select-none tracking-tighter">AGCT_TTCG_AAAT_CCGG_GGTT</div>
               </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-[8px] font-black uppercase text-zinc-600 tracking-widest block">Parameter_History</label>
            <div className="p-3 bento-inner bg-black/20 h-full flex flex-col justify-between">
               <div className="flex items-end gap-1 h-20">
                  {[65, 82, 91, 74, 98, 88, 92, 85, 96, 94].map((h, i) => (
                    <div key={i} className="flex-1 bg-zinc-900/50 rounded-t-[1px] relative group/bar mt-auto">
                       <motion.div 
                         initial={{ height: 0 }}
                         animate={{ height: `${h}%` }}
                         className={`absolute bottom-0 left-0 right-0 ${i > 7 ? 'bg-emerald-500/40' : 'bg-blue-600/30'} group-hover/bar:brightness-125 transition-all`}
                       >
                          <div className={`w-full h-0.5 absolute top-0 ${i > 7 ? 'bg-emerald-400' : 'bg-blue-400'}`} />
                       </motion.div>
                       {i === 9 && <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.8)]" />}
                    </div>
                  ))}
               </div>
               <div className="flex justify-between items-center text-[7px] font-mono text-zinc-600 mt-2">
                  <span>SCENE_01</span>
                  <div className="w-1 h-1 bg-zinc-800 rounded-full" />
                  <div className="w-1 h-1 bg-zinc-800 rounded-full" />
                  <span>SCENE_ACTIVE</span>
               </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 pt-3 border-t border-zinc-900">
           {[
             { label: 'FACE', val: 98, trend: 'stable' },
             { label: 'OUTFIT', val: 94, trend: 'up' },
             { label: 'MOOD', val: 96, trend: 'stable' },
             { label: 'LIGHT', val: 91, trend: 'down' }
           ].map(trait => (
             <div key={trait.label} className="text-center p-2 bento-inner bg-black/40 group/trait relative overflow-hidden">
                <div className="text-[7px] text-zinc-600 font-black mb-1 group-hover/trait:text-blue-500 transition-colors uppercase pr-3">{trait.label}</div>
                <div className="text-[9px] font-mono text-zinc-300 group-hover/trait:text-white">{trait.val}%</div>
                <div className={`absolute top-2 right-1.5 w-1 h-1 rounded-full ${trait.trend === 'up' ? 'bg-emerald-500' : trait.trend === 'down' ? 'bg-red-500' : 'bg-blue-500/50'}`} />
             </div>
           ))}
        </div>
      </section>

      {/* Prompt Engine - Bento Card - Row 5-6, Col 1-4 */}
      <section className="col-start-1 col-span-4 row-start-5 row-span-2 bento-card p-4">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-4">
              <div className="flex gap-2 border-r border-zinc-800 pr-3">
                 {(['video', 'image', 'audio'] as MediaType[]).map((type) => (
                   <button
                     key={type}
                     onClick={() => setMediaType(type)}
                     className={`p-1 rounded-md transition-all relative ${
                       mediaType === type ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-zinc-600 hover:text-zinc-400 hover:bg-zinc-900'
                     }`}
                   >
                     {type === 'video' ? <Film className="w-3 h-3" /> : type === 'image' ? <ImageIcon className="w-3 h-3" /> : <Music className="w-3 h-3" />}
                     {type === 'video' && mediaType === 'image' && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full border border-black animate-pulse" title="Image to Video mode available" />
                     )}
                   </button>
                 ))}
                 <button 
                   className="p-1 rounded-md text-zinc-600 hover:text-blue-400 hover:bg-zinc-900 transition-all"
                   title="Upload image for I2V conversion"
                   onClick={() => {/* Trigger file input */}}
                 >
                   <Layers className="w-3 h-3" />
                 </button>
              </div>
             <div className="flex items-center gap-3">
                {['prompt', 'script'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all relative ${
                      activeTab === tab ? 'text-zinc-200' : 'text-zinc-600 hover:text-zinc-400'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && <motion.div layoutId="tabUnderline" className="absolute -bottom-1 left-0 right-0 h-0.5 bg-blue-600" />}
                  </button>
                ))}
             </div>
          </div>
          <div className="flex gap-1.5">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              title="View full prompt history"
              className="px-2 py-1 bg-zinc-900 border border-zinc-800 rounded text-[8px] text-zinc-500 uppercase font-bold hover:text-zinc-200 hover:border-zinc-700 transition-all flex items-center gap-1.5"
            >
              <History className="w-3 h-3" />
              <span>History</span>
            </button>
            <button 
              onClick={handleAIAction}
              disabled={isOptimizing || !prompt}
              className="px-2 py-1 bg-blue-600 rounded text-white text-[8px] uppercase font-black tracking-widest shadow-[0_0_15px_rgba(37,99,235,0.2)] hover:bg-blue-500 disabled:opacity-30 transition-all font-mono group"
            >
              <div className="flex items-center gap-2">
                 <Wand2 className="w-3 h-3 group-hover:rotate-12 transition-transform" />
                 AI_WORLD_ENGINE
              </div>
            </button>
          </div>
        </div>
        
        {promptHistory.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-2 no-scrollbar scroll-smooth">
             <span className="text-[7px] text-zinc-700 font-black uppercase py-1 shrink-0 flex items-center">Recent:</span>
             {promptHistory.slice(0, 4).map((h, i) => (
               <button
                 key={i}
                 onClick={() => setPrompt(h)}
                 className="px-2 py-1 bento-inner bg-zinc-900/40 border-zinc-800 text-[8px] text-zinc-500 truncate max-w-[120px] hover:text-zinc-300 hover:border-zinc-700 transition-all whitespace-nowrap"
               >
                 {h}
               </button>
             ))}
          </div>
        )}
        <div className="flex-grow bento-inner flex flex-col relative group overflow-hidden bg-black/40">
           <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={activeTab === 'prompt' ? "Enter cinematic directives..." : "Input raw sequence script..."}
              className="flex-grow p-4 bg-transparent outline-none border-none text-[11px] text-zinc-400 font-mono leading-relaxed resize-none placeholder:text-zinc-800 focus:text-zinc-200"
           />
           <div className="absolute bottom-3 right-3 flex items-center gap-3">
             <div className="text-[9px] font-mono text-zinc-700 uppercase tracking-tighter opacity-0 group-focus-within:opacity-100 transition-opacity">Ctrl+Enter to fire</div>
             <button 
               onClick={handleGenerate}
               disabled={!prompt}
               className="w-10 h-10 rounded-xl bg-white text-black flex items-center justify-center transition-all hover:scale-105 active:scale-95 disabled:opacity-20"
             >
               <Send className="w-4 h-4" />
             </button>
           </div>
        </div>
      </section>

      {/* World Synthesis Module - Bento Card - Row 5-6, Col 10-12 */}
      <section className="col-start-10 col-span-3 row-start-5 row-span-2 bento-card p-4 group/env flex flex-col">
        <h3 className="text-[10px] font-black uppercase text-zinc-500 mb-3 flex items-center justify-between tracking-[0.2em]">
          <span className="flex items-center gap-2">
            <Mountain className="w-3.5 h-3.5 text-blue-500 group-hover/env:rotate-12 transition-transform" />
            World_Synthesis.vfx
          </span>
          <div className="flex gap-1">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
             <div className="w-2 h-2 bg-blue-500/30 rounded-full" />
          </div>
        </h3>
        <div className="space-y-3 flex-grow overflow-y-auto custom-scrollbar">
           <div className="p-2 bento-inner bg-blue-600/5 border-blue-600/20 relative overflow-hidden group/biome">
              <div className="text-[9px] text-blue-400 font-bold mb-1 flex justify-between items-center">
                 <span className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> Biome: Dynamic_Cyber</span>
                 <span className="text-[7px] text-emerald-500 animate-pulse bg-emerald-500/10 px-1 rounded border border-emerald-500/20">LIVE_SYNTHESIS</span>
              </div>
              <div className="h-1 w-full bg-blue-900/30 overflow-hidden rounded mb-2">
                 <motion.div 
                   animate={{ x: ['-100%', '100%'] }}
                   transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                   className="h-full bg-blue-500 w-1/3 blur-sm" 
                 />
                 <div className="h-full bg-blue-500/60 w-3/4 absolute top-0 shimmer" />
              </div>
              <div className="flex justify-between items-center text-[7px] text-zinc-500 font-mono">
                 <span>RES: 4K_GEN</span>
                 <span>TICKS: 240FPS_SIM</span>
              </div>
           </div>

           <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                 <span className="text-[8px] text-zinc-600 font-bold uppercase">Anim_Intensity</span>
                 <span className="text-[8px] text-blue-400 font-mono">0.85x</span>
              </div>
              <div className="h-1 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                 <div className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 w-[85%]" />
              </div>
           </div>

           <div className="grid grid-cols-2 gap-2">
              <button className="p-2 bento-inner text-[8px] uppercase font-black text-zinc-400 hover:text-blue-400 hover:border-blue-500/30 transition-all bg-black/40 flex flex-col items-center gap-1 group/btn">
                 <Layers className="w-3 h-3 group-hover/btn:scale-110 transition-transform" />
                 Volumetrics
              </button>
              <button className="p-2 bento-inner text-[8px] uppercase font-black text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/30 transition-all bg-black/40 flex flex-col items-center gap-1 group/btn">
                 <Sparkles className="w-3 h-3 group-hover/btn:scale-110 transition-transform" />
                 Particle_Gen
              </button>
           </div>

           <div className="p-2 bento-inner flex justify-between items-center text-[9px] font-mono bg-emerald-500/5 border-emerald-500/10">
              <span className="text-emerald-500/80 flex items-center gap-2 font-black">
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                 ATMOSPHERIC_ENGINE
              </span>
              <div className="w-6 h-3 bg-emerald-500/20 rounded-full relative cursor-pointer border border-emerald-500/30">
                 <div className="absolute right-0.5 top-0.5 w-2 h-2 bg-emerald-500 rounded-full" />
              </div>
           </div>
        </div>
      </section>

      {/* History Panel Side-bar style overlay */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-xl z-[100]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 h-full w-96 bg-zinc-950 border-l border-zinc-800 z-[101] flex flex-col shadow-2xl p-6"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                   <History className="w-4 h-4 text-blue-500" />
                   <h2 className="text-xs font-black uppercase tracking-[0.2em] text-blue-500">Prompt_Log.v2</h2>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={clearHistory}
                    className="text-[9px] font-black uppercase text-zinc-500 hover:text-red-500 transition-colors flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear
                  </button>
                  <button onClick={() => setShowHistory(false)} className="text-zinc-600 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4">
                {promptHistory.map((item, idx) => (
                  <div 
                    key={idx} 
                    className="p-4 rounded-xl border border-zinc-900 bg-zinc-900/40 hover:border-blue-900/50 transition-all cursor-pointer group"
                    onClick={() => { setPrompt(item); setShowHistory(false); }}
                  >
                    <p className="text-[11px] text-zinc-400 font-mono line-clamp-4 leading-relaxed italic">"{item}"</p>
                    <div className="mt-4 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                       <span className="text-[9px] text-blue-600 font-bold uppercase tracking-tighter">Load into workspace</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
