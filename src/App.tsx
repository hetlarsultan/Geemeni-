import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import PromptWorkspace from './components/PromptWorkspace';
import { VideoModel, ShotConfig } from './types';
import { motion } from 'motion/react';

export default function App() {
  const [model, setModel] = useState<VideoModel>('Sora 2');
  const [config, setConfig] = useState<ShotConfig>({
    shotType: 'Wide Shot',
    motion: 'Slow Pull-out',
    lighting: 'Cinematic',
    style: 'Photorealistic',
    fps: 24,
    aspectRatio: '16:9'
  });

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-black text-white p-6 font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="flex justify-between items-center mb-6 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <div className="w-4 h-4 bg-white rounded-sm"></div>
          </div>
          <h1 className="text-xl font-bold tracking-tight uppercase">
            AI Video Studio <span className="text-blue-500">Pro v2</span>
          </h1>
        </div>
        <div className="flex items-center space-x-4 bg-zinc-900 rounded-full px-4 py-1.5 border border-zinc-800">
          <span className="text-xs text-zinc-400">
            System: <span className="text-green-500 font-medium">Optimal</span>
          </span>
          <div className="w-px h-3 bg-zinc-700"></div>
          <span className="text-xs text-zinc-400 font-mono">GPU: RTX 4090 x2</span>
        </div>
      </header>

      {/* Bento Grid Content */}
      <div className="grid grid-cols-12 grid-rows-6 gap-4 flex-grow overflow-hidden relative z-10">
        <Sidebar 
          model={model} 
          setModel={setModel} 
          config={config} 
          setConfig={setConfig} 
        />
        <PromptWorkspace model={model} config={config} />
      </div>

      {/* Footer */}
      <footer className="mt-6 flex justify-between items-center text-[10px] text-zinc-500 font-mono shrink-0">
        <div className="flex space-x-6 uppercase tracking-widest">
          <span>BUILD: v2.5.0-STABLE</span>
          <span>WORKSPACE: BENTO_GRID_PRO</span>
          <span>USER: HETLARSULTAN</span>
        </div>
        <div className="flex space-x-4 items-center">
          <span className="text-blue-500/60 font-bold uppercase">Enterprise License</span>
          <div className="w-1 h-3 bg-zinc-800"></div>
          <span className="text-zinc-600">© 2026 AI VIDEO LABS</span>
        </div>
      </footer>
    </div>
  );
}
