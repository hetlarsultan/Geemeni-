import React from 'react';
import { Settings2, Camera, Zap, Layout, Monitor, Film, Mic2, Users, Dna } from 'lucide-react';
import { VideoModel, ShotConfig } from '../types';

interface SidebarProps {
  model: VideoModel;
  setModel: (model: VideoModel) => void;
  config: ShotConfig;
  setConfig: (config: ShotConfig) => void;
}

const MODELS: VideoModel[] = ['Sora 2', 'Kling v1.5', 'Veo 3.1', 'Luma Dream Machine', 'Runway Gen-3'];
const SHOT_TYPES = ['Wide Shot', 'Close Up', 'Medium Shot', 'Low Angle', 'High Angle', 'Aerial'];
const ASPECT_RATIOS: ('16:9' | '9:16' | '1:1')[] = ['16:9', '9:16', '1:1'];

export default function Sidebar({ model, setModel, config, setConfig }: SidebarProps) {
  return (
    <>
      {/* AI Model Suite - Bento Card - Row 3-4, Col 9-12 */}
      <section className="col-start-9 col-span-4 row-start-3 row-span-2 bento-card p-4">
        <h3 className="text-[10px] font-black uppercase text-zinc-500 mb-3 flex items-center justify-between tracking-[0.2em]">
          <span className="flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-blue-500" />
            Model_Suite.lib
          </span>
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
        </h3>
        <div className="space-y-1.5 overflow-y-auto pr-1">
          {MODELS.map((m) => (
            <button
              key={m}
              onClick={() => setModel(m)}
              className={`w-full flex items-center justify-between p-2.5 rounded-lg text-[11px] transition-all border ${
                model === m
                  ? 'bg-blue-600/10 border-blue-600/30 text-white shadow-[0_0_15px_rgba(37,99,235,0.1)]'
                  : 'bg-zinc-950/20 border-zinc-800/40 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
              }`}
            >
              <span className="font-bold tracking-tight">{m}</span>
              <div className={`w-1 h-1 rounded-full ${model === m ? 'bg-blue-400' : 'bg-zinc-800'}`} />
            </button>
          ))}
        </div>
      </section>

      {/* Casting List - Bento Card - Row 5-6, Col 5-7 */}
      <section className="col-start-5 col-span-3 row-start-5 row-span-2 bento-card p-4">
        <h3 className="text-[10px] font-black uppercase text-zinc-500 mb-4 flex items-center justify-between tracking-[0.2em]">
          <span className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-blue-500" />
            Casting_List.io
          </span>
          <span className="text-zinc-700 font-mono text-[8px]">ACTIVE_03</span>
        </h3>
        <div className="space-y-2">
           {[
             { name: 'Elara_Prime', role: 'Protagonist', status: 'LOCKED' },
             { name: 'Kaelen_Echo', role: 'Support', status: 'READY' },
             { name: 'Shadow_Stalker', role: 'Antagonist', status: 'DRAFT' }
           ].map((actor, i) => (
             <div key={i} className="p-2 bento-inner flex items-center justify-between group cursor-pointer hover:border-blue-500/30 transition-all">
                <div className="flex items-center gap-2">
                   <div className={`w-1.5 h-1.5 rounded-full ${actor.status === 'LOCKED' ? 'bg-blue-500' : actor.status === 'READY' ? 'bg-emerald-500' : 'bg-zinc-800'}`} />
                   <div>
                      <div className="text-[9px] font-bold text-zinc-300">{actor.name}</div>
                      <div className="text-[7px] text-zinc-600 uppercase tracking-tighter">{actor.role}</div>
                   </div>
                </div>
                <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-zinc-900 rounded">
                   <Dna className="w-2.5 h-2.5 text-zinc-400" />
                </button>
             </div>
           ))}
        </div>
      </section>

      {/* Audio Workspace - Bento Card - Row 5-6, Col 8-9 */}
      <section className="col-start-8 col-span-2 row-start-5 row-span-2 bento-card p-4">
        <h3 className="text-[10px] font-black uppercase text-zinc-500 mb-4 flex items-center justify-between tracking-[0.2em]">
          <span className="flex items-center gap-2">
            <Mic2 className="w-3.5 h-3.5 text-blue-500" />
            Vocal_Matrix
          </span>
          <span className="text-[8px] bg-blue-500/10 text-blue-400 px-1 border border-blue-500/20 rounded">MULTI_TRACK</span>
        </h3>
        <div className="space-y-3">
          <div className="space-y-2 max-h-[85px] overflow-y-auto pr-1">
             {[
               { id: 'actor_1', name: 'Elara', voice: 'Antoni', sync: 98 },
               { id: 'actor_2', name: 'Kaelen', voice: 'Rachel', sync: 92 },
               { id: 'actor_3', name: 'Shadow', voice: 'Marcus', sync: 0 }
             ].map((v) => (
               <div key={v.id} className="p-1.5 bento-inner bg-black/40 flex flex-col gap-1 hover:border-blue-500/30 transition-all cursor-pointer">
                  <div className="flex justify-between items-center text-[8px] font-mono">
                     <span className="text-zinc-300 font-bold">{v.name} &gt; {v.voice}</span>
                     <span className={v.sync > 0 ? 'text-blue-500' : 'text-zinc-700'}>{v.sync}%</span>
                  </div>
                  <div className="h-0.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                     <div className={`h-full transition-all duration-1000 ${v.sync > 0 ? 'bg-blue-600' : 'bg-transparent'}`} style={{ width: `${v.sync}%` }} />
                  </div>
               </div>
             ))}
          </div>
          <div className="flex items-center justify-between px-1">
             <span className="text-[8px] text-zinc-600 font-bold uppercase">Auto-Sync With Video</span>
             <div className="w-6 h-3 bg-blue-600/20 rounded-full relative cursor-pointer border border-blue-600/30">
                <div className="absolute right-0.5 top-0.5 w-2 h-2 bg-blue-500 rounded-full" />
             </div>
          </div>
          <button className="w-full py-1.5 bento-inner text-[8px] uppercase font-black text-blue-400 border-blue-600/20 bg-blue-600/5 hover:bg-blue-600 hover:text-white transition-all shadow-lg shadow-blue-900/10">
             Sync_All_Mouths
          </button>
        </div>
      </section>
    </>
  );
}
