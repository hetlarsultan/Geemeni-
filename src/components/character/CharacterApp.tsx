import React, { useState, useCallback, useRef } from 'react';
import { 
  Mic2, MessageSquare, UserCheck, Globe, Brain, Play, RotateCcw, 
  Download, Image as ImageIcon, Settings, Sparkles, Volume2, 
  User, Home, Layers, Video, ShieldCheck, Zap, Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CharacterStage } from './CharacterStage';
import { 
  generateLipSyncVoice, 
  VisemeFrame, 
  DIALECTS, 
  VOICE_PROFILES, 
  Dialect, 
  VoiceProfile 
} from '../../services/voiceService';

interface CharacterAppProps {
  isMobile?: boolean;
}

export default function CharacterApp({ isMobile }: CharacterAppProps) {
  const [prompt, setPrompt] = useState('');
  const [dialect, setDialect] = useState<Dialect>('standard');
  const [voice, setVoice] = useState<VoiceProfile>('male');
  const [expression, setExpression] = useState<'happy' | 'sad' | 'angry' | 'neutral'>('neutral');
  const [environment, setEnvironment] = useState<'desert' | 'city' | 'house' | 'mosque'>('desert');
  
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [visemes, setVisemes] = useState<VisemeFrame[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAnimate = useCallback(async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    
    try {
      const result = await generateLipSyncVoice(prompt, dialect, voice);
      setVisemes(result.visemes);
      
      // Simultaneous real TTS trigger (Browser)
      const utterance = new SpeechSynthesisUtterance(prompt);
      const voices = window.speechSynthesis.getVoices();
      
      // Rough mapping for Arabic voices
      const targetVoice = voices.find(v => v.lang.includes('ar')) || voices[0];
      if (targetVoice) utterance.voice = targetVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  }, [prompt, dialect, voice]);

  return (
    <div className="flex flex-col h-full w-full gap-4 p-4 font-sans text-white bg-black">
      {/* Header HUD */}
      <section className="flex justify-between items-center bento-card p-4 h-16 shrink-0">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
               <UserCheck className="w-6 h-6 text-white" />
            </div>
            <div>
               <h1 className="text-sm font-black uppercase tracking-widest">Avatar_Synthesis_v4</h1>
               <span className="text-[8px] text-zinc-500 font-mono tracking-tighter">PROTO_CORE_v2.5 // LIVE_RETARGETING</span>
            </div>
         </div>
         <div className="flex gap-4">
            <div className="flex flex-col items-end">
               <span className="text-[8px] font-black text-zinc-500 uppercase tracking-widest">Signal_Strength</span>
               <div className="flex gap-0.5 mt-1">
                  {[1, 1, 1, 1, 0.5].map((op, i) => <div key={i} className="w-1 h-3 bg-blue-500 rounded-full" style={{ opacity: op }} />)}
               </div>
            </div>
         </div>
      </section>

      <div className="flex flex-grow gap-4 min-h-0 overflow-hidden">
        {/* Sidebar Controls */}
        <aside className={`${isMobile ? 'hidden' : 'w-72'} flex flex-col gap-4 shrink-0`}>
          <div className="bento-card p-4 flex flex-col gap-4 overflow-y-auto custom-scrollbar">
            {/* Dialect Selection */}
            <div>
               <h3 className="text-[9px] font-black uppercase text-zinc-500 mb-3 flex items-center gap-2">
                 <Globe className="w-3.5 h-3.5 text-emerald-400" />
                 Dialect_Module
               </h3>
               <div className="grid grid-cols-2 gap-2">
                 {DIALECTS.map(d => (
                   <button 
                     key={d.id} 
                     onClick={() => setDialect(d.id)}
                     className={`p-2 bento-inner flex flex-col items-center gap-1 transition-all ${
                       dialect === d.id ? 'bg-emerald-600/20 border-emerald-600/50 text-white' : 'bg-black/40 text-zinc-500 border-zinc-900'
                     }`}
                   >
                     <span className="text-[8px] font-black">{d.label}</span>
                     <span className="text-[6px] opacity-60 text-center">{d.desc}</span>
                   </button>
                 ))}
               </div>
            </div>

            {/* Voice Profile */}
            <div>
               <h3 className="text-[9px] font-black uppercase text-zinc-500 mb-3 flex items-center gap-2">
                 <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                 Linguistics_Engine
               </h3>
               <div className="grid grid-cols-2 gap-2">
                 {VOICE_PROFILES.map(v => (
                   <button 
                     key={v.id} 
                     onClick={() => setVoice(v.id)}
                     className={`p-2 bento-inner flex flex-col items-center gap-1 transition-all ${
                       voice === v.id ? 'bg-blue-600/20 border-blue-600/50 text-white' : 'bg-black/40 text-zinc-500 border-zinc-900'
                     }`}
                   >
                     <span className="text-[8px] font-black">{v.label}</span>
                   </button>
                 ))}
               </div>
            </div>

            {/* Expressions */}
            <div>
               <h3 className="text-[9px] font-black uppercase text-zinc-500 mb-3 flex items-center gap-2">
                 <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                 Mood_Biosphere
               </h3>
               <div className="grid grid-cols-2 gap-2">
                 {['neutral', 'happy', 'sad', 'angry'].map(exp => (
                   <button 
                     key={exp} 
                     onClick={() => setExpression(exp as any)}
                     className={`p-2 bento-inner flex items-center justify-center gap-2 transition-all ${
                       expression === exp ? 'bg-amber-600/20 border-amber-600/50 text-white' : 'bg-black/40 text-zinc-500 border-zinc-900'
                     }`}
                   >
                     <span className="text-[8px] font-black uppercase">{exp}</span>
                   </button>
                 ))}
               </div>
            </div>

            {/* Environment */}
            <div>
               <h3 className="text-[9px] font-black uppercase text-zinc-500 mb-3 flex items-center gap-2">
                 <Layers className="w-3.5 h-3.5 text-purple-400" />
                 Environmental_Mapping
               </h3>
               <div className="grid grid-cols-2 gap-2">
                 {['desert', 'city', 'house', 'mosque'].map(env => (
                   <button 
                     key={env} 
                     onClick={() => setEnvironment(env as any)}
                     className={`p-2 bento-inner flex items-center justify-center gap-2 transition-all ${
                       environment === env ? 'bg-purple-600/20 border-purple-600/50 text-white' : 'bg-black/40 text-zinc-500 border-zinc-900'
                     }`}
                   >
                     <span className="text-[8px] font-black uppercase">{env}</span>
                   </button>
                 ))}
               </div>
            </div>
          </div>
        </aside>

        {/* Main Canvas Viewport */}
        <section className="flex-grow flex flex-col gap-4 h-full relative">
           <div className="flex-grow bento-card relative overflow-hidden h-full">
              <CharacterStage 
                visemes={visemes} 
                isSpeaking={isSpeaking} 
                expression={expression}
                background={environment}
              />
           </div>

           {/* Input Controls */}
           <div className="bento-card p-4 shrink-0 bg-zinc-950/80 backdrop-blur-xl border border-white/5 space-y-4">
              <div className="flex gap-4 items-end">
                <div className="flex-grow relative group">
                  <div className="absolute left-4 top-4">
                    <MessageSquare className="w-5 h-5 text-zinc-500 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Type or paste text for character execution... (Arabic Supported)"
                    className="w-full bg-black/50 border border-zinc-800 rounded-2xl p-4 pl-12 pr-12 min-h-[100px] text-sm font-mono text-zinc-300 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all resize-none shadow-inner"
                  />
                  <div className="absolute right-4 bottom-4 flex items-center gap-3">
                    <div className="text-[8px] font-mono text-zinc-600 uppercase tracking-tighter opacity-0 group-focus-within:opacity-100 transition-opacity">Ctrl+Enter to fire</div>
                    <button className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center hover:bg-zinc-800 transition-all group/mic">
                        <Mic2 className="w-5 h-5 text-zinc-500 group-hover/mic:text-emerald-500 transition-colors" />
                    </button>
                  </div>
                </div>
                
                <button 
                   onClick={handleAnimate}
                   disabled={!prompt || isGenerating}
                   className="w-24 h-24 rounded-3xl bg-blue-600 flex flex-col items-center justify-center gap-2 shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 disabled:opacity-30 disabled:grayscale transition-all overflow-hidden relative group/fire"
                >
                   {isGenerating ? <Loader2 className="w-8 h-8 animate-spin" /> : <Zap className="w-8 h-8 group-hover/fire:animate-pulse" />}
                   <span className="text-[9px] font-black uppercase tracking-widest">Execute</span>
                   <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover/fire:opacity-100 transition-opacity" />
                </button>
              </div>

              <div className="flex justify-between items-center border-t border-zinc-900 pt-3">
                 <div className="flex gap-4 text-[9px] font-mono text-zinc-600 uppercase tracking-widest">
                    <span className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Identity_Verified</span>
                    <span className="flex items-center gap-2"><Cpu className="w-3.5 h-3.5 text-blue-500" /> GPU_Acceleration: ON</span>
                 </div>
                 <div className="flex gap-2">
                    <button className="px-4 py-1.5 bento-inner bg-black/40 text-[9px] font-black uppercase flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
                       <Download className="w-3.5 h-3.5" />
                       Export_Vid
                    </button>
                    <button className="px-4 py-1.5 bento-inner bg-black/40 text-[9px] font-black uppercase flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
                       <Settings className="w-3.5 h-3.5" />
                       Retargeting_Params
                    </button>
                 </div>
              </div>
           </div>
        </section>
      </div>
    </div>
  );
}

const Loader2 = ({ className }: { className: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" >
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);
