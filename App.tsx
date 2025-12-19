
import React, { useState, useEffect } from 'react';
import { AppState } from './types';
import { GeminiService } from './geminiService';
import Camera from './Camera';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    image: null,
    analysis: null,
    videoUrl: null,
    isAnalyzing: false,
    isAnimating: false,
    error: null,
    animationProgress: ""
  });
  const [showCamera, setShowCamera] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const checkStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    setIsStandalone(checkStandalone);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setState(prev => ({ ...prev, image: base64, analysis: null, videoUrl: null, error: null }));
        analyzeRock(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCapture = (base64: string) => {
    setState(prev => ({ ...prev, image: base64, analysis: null, videoUrl: null, error: null }));
    setShowCamera(false);
    analyzeRock(base64);
  };

  const analyzeRock = async (imageB64: string) => {
    setState(prev => ({ ...prev, isAnalyzing: true, error: null }));
    try {
      const result = await GeminiService.analyzeRock(imageB64);
      setState(prev => ({ ...prev, analysis: result, isAnalyzing: false }));
    } catch (err: any) {
      console.error("Error en análisis:", err);
      setState(prev => ({ 
        ...prev, 
        isAnalyzing: false, 
        error: err.message || "Ocurrió un error inesperado al conectar con el servidor."
      }));
    }
  };

  const reset = () => {
    setState({
      image: null,
      analysis: null,
      videoUrl: null,
      isAnalyzing: false,
      isAnimating: false,
      error: null,
      animationProgress: ""
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 overflow-x-hidden">
      <header className="bg-slate-900 text-white p-4 sticky top-0 z-30 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 p-1.5 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-900" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-black uppercase tracking-tighter">Undac Rocas</h1>
            <p className="text-[8px] text-amber-500 font-bold uppercase">Ing. Geológica</p>
          </div>
        </div>
        <button onClick={reset} className="p-2 opacity-70">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </header>

      <main className="flex-1 p-4 max-w-lg mx-auto w-full space-y-6">
        {state.error && (
          <div className="bg-red-50 border-2 border-red-100 p-4 rounded-2xl flex items-start gap-3 animate-bounce">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500 shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="text-xs font-bold text-red-700 leading-tight">
              <p className="uppercase mb-1">Error de Proceso</p>
              <p className="opacity-80 font-medium">{state.error}</p>
            </div>
          </div>
        )}

        {!state.image ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-10">
            <div className="relative">
              <div className="absolute inset-0 bg-amber-500 blur-3xl opacity-20 rounded-full"></div>
              <div className="bg-white p-8 rounded-full shadow-2xl relative border-4 border-slate-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="text-2xl font-black uppercase tracking-tight">Escáner Geológico</h2>
              <p className="text-slate-500 text-xs font-medium px-8">Analiza rocas y minerales al instante con Inteligencia Artificial.</p>
            </div>

            <div className="grid gap-3 w-full px-4">
              <button 
                onClick={() => setShowCamera(true)}
                className="bg-slate-900 text-white py-5 rounded-3xl font-black text-sm shadow-xl active:scale-95 transition-transform"
              >
                CAPTURAR DESDE CÁMARA
              </button>
              <label className="bg-white border-2 border-slate-200 py-5 rounded-3xl font-bold text-slate-600 flex items-center justify-center cursor-pointer text-sm">
                SUBIR DE GALERÍA
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="relative aspect-square rounded-[2.5rem] overflow-hidden shadow-2xl bg-white border-4 border-white group">
              <img src={state.image} alt="Target" className="w-full h-full object-cover" />
              {state.isAnalyzing && (
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm flex flex-col items-center justify-center text-white p-6 text-center">
                  <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="font-black text-[10px] uppercase tracking-widest mb-1">Identificando Minerales</p>
                  <p className="text-[9px] opacity-60 italic">Consultando base de datos geológica...</p>
                </div>
              )}
            </div>

            {state.analysis && (
              <div className="space-y-4">
                <div className="bg-white p-6 rounded-[2rem] shadow-lg border border-slate-100">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-xl font-black uppercase tracking-tight leading-none">{state.analysis.name}</h2>
                      <p className="text-amber-600 font-black text-[10px] uppercase mt-1 tracking-widest">{state.analysis.type}</p>
                    </div>
                    <div className="bg-slate-900 text-white px-3 py-1 rounded-full text-[8px] font-black uppercase">UNDAC AI</div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    <div className="bg-slate-50 p-3 rounded-2xl">
                      <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Textura</p>
                      <p className="text-[11px] font-bold">{state.analysis.texture}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-2xl">
                      <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Composición</p>
                      <p className="text-[11px] font-bold">{state.analysis.composition}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {state.analysis.characteristics.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 text-[10px] font-medium text-slate-600">
                        <div className="w-1 h-1 bg-amber-500 rounded-full"></div>
                        {c}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-xl">
                  <h3 className="text-amber-500 text-[10px] font-black uppercase tracking-widest mb-2">Contexto de Formación</h3>
                  <p className="text-[11px] leading-relaxed font-medium italic opacity-90 leading-tight">
                    {state.analysis.geologicalContext}
                  </p>
                </div>
              </div>
            )}
            
            <button onClick={reset} className="w-full text-center py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Analizar otra roca</button>
          </div>
        )}
      </main>

      {showCamera && <Camera onCapture={handleCapture} onClose={() => setShowCamera(false)} />}
    </div>
  );
};

export default App;
