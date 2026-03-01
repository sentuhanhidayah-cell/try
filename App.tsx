
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Scene, UserInput, Dialect, AspectRatio, ActiveTab, SavedProject, ImageMergeInput, SubjectType } from './types';
import { SCENE_TEMPLATES_8, SCENE_TEMPLATES_4, DIALECTS, ASPECT_RATIOS, IMAGE_STYLES, BACKGROUND_STYLES, VIEW_ANGLES, CAMERA_VIEWS, STORY_THEMES, SIGNBOARD_STYLES, SCENE_MOODS, DIALOGUE_STYLES } from './constants';
import { SceneCard } from './components/SceneCard';
import { generateStoryScript, generateSceneImage, generateMergedImage, startVideoGeneration, checkVideoStatus } from './services/geminiService';
import { playSound } from './utils/audio';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('Dashboard');
  const [lang, setLang] = useState<'BM' | 'BI'>('BM');
  const [theme, setTheme] = useState<'indigo' | 'purple' | 'pink'>('indigo');
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [imageToEdit, setImageToEdit] = useState<string | null>(null);
  const [sceneIdToEdit, setSceneIdToEdit] = useState<number | null>(null);

  const [input, setInput] = useState<UserInput>({
    style: IMAGE_STYLES[0],
    subjectType: 'Model',
    storyTheme: STORY_THEMES[0],
    dialogueStyle: DIALOGUE_STYLES[0],
    language: 'Bahasa Melayu',
    dialect: 'Standard',
    aspectRatio: '9:16',
    instructions: '',
    photos: [],
    sceneCount: 4,
    signboardText: '',
    signboardStyle: SIGNBOARD_STYLES[0],
    isConsistencyLocked: true
  });

  const [scenes, setScenes] = useState<Scene[]>(
    (SCENE_TEMPLATES_4 as any[]).map(t => ({ ...t, visualPrompt: '', visualPromptBM: '', dialogue: '', mood: '', isGenerating: false }))
  );

  const [gallery, setGallery] = useState<SavedProject[]>([]);
  const [mergeHistory, setMergeHistory] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const template = input.sceneCount === 4 ? SCENE_TEMPLATES_4 : SCENE_TEMPLATES_8;
    setScenes((template as any[]).map(t => ({ ...t, visualPrompt: '', visualPromptBM: '', dialogue: '', mood: '', isGenerating: false })));
  }, [input.sceneCount]);

  useEffect(() => {
    const saved = localStorage.getItem('vsc_gallery');
    if (saved) setGallery(JSON.parse(saved));
    const savedSound = localStorage.getItem('vsc_sound');
    if (savedSound !== null) setIsSoundEnabled(savedSound === 'true');
  }, []);

  const handleGenerateVideo = async (sceneId: number) => {
    // According to safety guidelines, Veo requires manual key selection
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }

    const scene = scenes.find(s => s.id === sceneId);
    if (!scene || !scene.visualPrompt) return;

    setScenes(prev => prev.map(s => s.id === sceneId ? { ...s, isVideoGenerating: true } : s));
    playSound('process', isSoundEnabled);

    try {
      let operation = await startVideoGeneration(
        scene.visualPrompt, 
        input.aspectRatio, 
        scene.imageUrl
      );

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        operation = await checkVideoStatus(operation);
      }

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) throw new Error("No video URL generated");

      // Use the correct header for downloading as per guidelines
      const finalRes = await fetch(downloadLink, {
        method: 'GET',
        headers: {
          'x-goog-api-key': process.env.API_KEY || '',
        },
      });
      
      if (!finalRes.ok) throw new Error(`Failed to download video: ${finalRes.statusText}`);
      
      const blob = await finalRes.blob();
      const videoUrl = URL.createObjectURL(blob as Blob);

      setScenes(prev => prev.map(s => s.id === sceneId ? { ...s, videoUrl, isVideoGenerating: false } : s));
      playSound('success', isSoundEnabled);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("entity was not found")) {
        await (window as any).aistudio.openSelectKey();
      }
      setScenes(prev => prev.map(s => s.id === sceneId ? { ...s, isVideoGenerating: false } : s));
      playSound('error', isSoundEnabled);
    }
  };

  const handleAutoCreate = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setGenerationStep('Menjana Skrip...');
    try {
      const scripts = await generateStoryScript(input, scenes);
      const updated = scenes.map((s, i) => ({
        ...s,
        title: scripts[i]?.title || s.title,
        visualPrompt: scripts[i]?.visualPrompt || '',
        visualPromptBM: scripts[i]?.visualPromptBM || '',
        dialogue: scripts[i]?.dialogue || '',
      }));
      setScenes(updated);
      for (let i = 0; i < updated.length; i++) {
        setGenerationStep(`Menjana Visual ${i+1}/${input.sceneCount}...`);
        const url = await generateSceneImage(
          updated[i].visualPrompt, 
          input.style, 
          input.aspectRatio, 
          input.photos[0],
          undefined,
          undefined,
          input.signboardText,
          input.signboardStyle
        );
        setScenes(prev => prev.map(s => s.id === updated[i].id ? { ...s, imageUrl: url } : s));
      }
      setGenerationStep('Siap!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateAllVideos = async () => {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }
    
    // Process scenes that have images but no videos yet
    const pendingScenes = scenes.filter(s => s.imageUrl && !s.videoUrl && !s.isVideoGenerating);
    if (pendingScenes.length === 0) return;

    for (const scene of pendingScenes) {
      await handleGenerateVideo(scene.id);
    }
  };

  const NavItem = ({ icon, label, id }: { icon: string, label: string, id: ActiveTab }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-sm ${
        activeTab === id ? `bg-indigo-600 text-white` : 'text-slate-400 hover:bg-slate-800'
      }`}
    >
      <span dangerouslySetInnerHTML={{ __html: icon }} className="w-5 h-5" />
      {isSidebarOpen && label}
    </button>
  );

  return (
    <div className="flex h-screen bg-[#070b14] text-slate-200 overflow-hidden font-['Plus_Jakarta_Sans']">
      {zoomedImage && <div className="fixed inset-0 z-[110] bg-black/95 flex items-center justify-center" onClick={() => setZoomedImage(null)}><img src={zoomedImage} className="max-w-full max-h-full object-contain" /></div>}
      
      <aside className={`hidden md:flex ${isSidebarOpen ? 'w-64' : 'w-20'} border-r border-slate-800 bg-slate-900/50 flex-col p-4`}>
        <div className="mb-10 px-2">
          <h1 className="font-black text-xl tracking-tighter uppercase text-indigo-500">VIDEO SCENE 2</h1>
          <p className="text-[8px] font-bold text-slate-500">VEO 3.1 ENGINE ACTIVE</p>
        </div>
        <nav className="flex-1 space-y-2">
          <NavItem id="Dashboard" label="Dashboard" icon='<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>' />
          <NavItem id="Creator" label="Video Creator" icon='<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>' />
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 md:p-10">
        <header className="mb-10 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-[0.3em]">{activeTab}</h2>
            <p className="text-indigo-400 text-xs font-bold">{generationStep || 'Ready to produce'}</p>
          </div>
          {activeTab === 'Creator' && (
            <div className="flex gap-3">
              {scenes.some(s => s.imageUrl && !s.videoUrl) && (
                <button 
                  onClick={handleGenerateAllVideos} 
                  disabled={isProcessing}
                  className="px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-700 transition-all flex items-center gap-2"
                >
                  <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  Generate All Videos
                </button>
              )}
              <button 
                onClick={handleAutoCreate} 
                disabled={isProcessing}
                className="px-6 py-3 bg-indigo-600 rounded-xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-600/20 hover:scale-105 active:scale-95 transition-all"
              >
                {isProcessing ? 'Generating...' : 'Start Production'}
              </button>
            </div>
          )}
        </header>

        {activeTab === 'Dashboard' && (
          <div className="max-w-4xl mx-auto text-center py-20">
             <h3 className="text-5xl font-black mb-6 bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">VEO 3 STORY MODE</h3>
             <p className="text-slate-400 mb-10 max-w-xl mx-auto">Create high-conversion video stories with AI models, realistic movements, and Malaysian dialects.</p>
             <button onClick={() => setActiveTab('Creator')} className="px-10 py-4 bg-indigo-600 rounded-2xl font-black uppercase tracking-widest text-sm shadow-2xl">Mula Sekarang</button>
          </div>
        )}

        {activeTab === 'Creator' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <aside className="lg:col-span-1 space-y-6">
              <div className="glass-panel p-6 rounded-2xl space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-3 block">Photos</label>
                  <div className="flex flex-wrap gap-2">
                    {input.photos.map((p, i) => <img key={i} src={p} className="w-10 h-10 rounded border border-indigo-500/30 object-cover" />)}
                    <label className="w-10 h-10 rounded border-2 border-dashed border-slate-700 flex items-center justify-center cursor-pointer"><input type="file" hidden multiple onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      files.forEach(f => {
                        const r = new FileReader();
                        r.onload = (ev) => setInput(prev => ({ ...prev, photos: [...prev.photos, ev.target?.result as string].slice(0, 5) }));
                        r.readAsDataURL(f);
                      });
                    }} />+</label>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Visual Style</label>
                  <select value={input.style} onChange={e => setInput({...input, style: e.target.value})} className="w-full bg-slate-800 p-2 rounded text-xs">
                    {IMAGE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Background</label>
                  <select 
                    value={input.backgroundStyle || BACKGROUND_STYLES[0]} 
                    onChange={e => setInput({...input, backgroundStyle: e.target.value})} 
                    className="w-full bg-slate-800 p-2 rounded text-xs"
                  >
                    {BACKGROUND_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Story Theme</label>
                  <select value={input.storyTheme} onChange={e => setInput({...input, storyTheme: e.target.value})} className="w-full bg-slate-800 p-2 rounded text-xs">
                    {STORY_THEMES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Dialogue Style</label>
                  <select value={input.dialogueStyle} onChange={e => setInput({...input, dialogueStyle: e.target.value})} className="w-full bg-slate-800 p-2 rounded text-xs">
                    {DIALOGUE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Dialect</label>
                  <select value={input.dialect} onChange={e => setInput({...input, dialect: e.target.value as any})} className="w-full bg-slate-800 p-2 rounded text-xs">
                    {DIALECTS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                   <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Aspect Ratio</label>
                   <select value={input.aspectRatio} onChange={e => setInput({...input, aspectRatio: e.target.value as any})} className="w-full bg-slate-800 p-2 rounded text-xs">
                    {ASPECT_RATIOS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Signboard Text</label>
                  <input 
                    type="text" 
                    value={input.signboardText} 
                    onChange={e => setInput({...input, signboardText: e.target.value})} 
                    placeholder="Contoh: Kedai Kopi"
                    className="w-full bg-slate-800 p-2 rounded text-xs outline-none focus:border-indigo-500 border border-transparent"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Signboard Style</label>
                  <select value={input.signboardStyle} onChange={e => setInput({...input, signboardStyle: e.target.value})} className="w-full bg-slate-800 p-2 rounded text-xs">
                    {SIGNBOARD_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-500 mb-2 block">Scene Count</label>
                  <div className="flex gap-2">
                    {[4, 8].map(n => (
                      <button 
                        key={n} 
                        onClick={() => setInput({...input, sceneCount: n as 4 | 8})}
                        className={`flex-1 py-2 rounded text-xs font-bold transition-all ${input.sceneCount === n ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-500'}`}
                      >
                        {n} Scenes
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </aside>
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {scenes.map(s => (
                <SceneCard 
                  key={s.id} 
                  scene={s} 
                  onUpdate={(id, up) => setScenes(prev => prev.map(sc => sc.id === id ? {...sc, ...up} : sc))}
                  onRegenerateImage={async (id) => {
                    const scene = scenes.find(x => x.id === id);
                    if (scene) {
                      setScenes(prev => prev.map(x => x.id === id ? {...x, isGenerating: true} : x));
                      const url = await generateSceneImage(
                        scene.visualPrompt, 
                        input.style, 
                        input.aspectRatio, 
                        input.photos[0],
                        undefined,
                        undefined,
                        input.signboardText,
                        input.signboardStyle
                      );
                      setScenes(prev => prev.map(x => x.id === id ? {...x, imageUrl: url, isGenerating: false} : x));
                    }
                  }}
                  onGenerateVideo={handleGenerateVideo}
                  onEditImage={() => {}}
                  onZoomImage={setZoomedImage}
                  isSoundEnabled={isSoundEnabled}
                />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
