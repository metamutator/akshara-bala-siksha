
import React from 'react';
import { UserProgress } from '../types';

interface Props {
  children: React.ReactNode;
  progress: UserProgress;
}

const Layout: React.FC<Props> = ({ children, progress }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-indigo-200">
              తె
            </div>
            <div>
              <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 telugu-font">
                అక్షర బాల శిక్ష
              </h1>
              <p className="text-[10px] font-black text-indigo-400 -mt-1 uppercase tracking-widest">akshara bāla śiksha</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex flex-col items-center bg-amber-50 px-4 py-2 rounded-2xl text-amber-600 border border-amber-100 min-w-[90px]">
              <span className="font-black text-xl">🔥 {progress.streak}</span>
              <div className="flex flex-col items-center leading-none">
                <span className="text-[10px] font-black telugu-font">వరుస రోజులు</span>
                <span className="text-[8px] font-bold text-amber-400 uppercase tracking-tighter">varusa rōjulu</span>
              </div>
            </div>
            <div className="flex flex-col items-center bg-indigo-50 px-4 py-2 rounded-2xl text-indigo-600 border border-indigo-100 min-w-[90px]">
              <span className="font-black text-xl">✨ {progress.points}</span>
              <div className="flex flex-col items-center leading-none">
                <span className="text-[10px] font-black telugu-font">పాయింట్లు</span>
                <span className="text-[8px] font-bold text-indigo-400 uppercase tracking-tighter">pāyiṇṭlu</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow p-6 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
        {children}
      </main>

      <footer className="bg-white py-12 px-6 border-t border-slate-100">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-2">
            <p className="text-slate-700 text-sm font-black telugu-font">
              కృత్రిమ జ్ఞానం (AI) వాడుతున్న తొలి తెలుగు ఉపకరణం.
            </p>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
              kṛtrima jñānaṃ (AI) vāḍutunna toli telugu upakaraṇaṃ.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-8">
            <div className="flex flex-col items-center">
              <span className="text-xs font-black text-indigo-600 telugu-font">ప్రగతి నివేదిక</span>
              <span className="text-[9px] font-bold text-indigo-300 uppercase">pragati nivēdika</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-xs font-black text-indigo-600 telugu-font">అమరికలు</span>
              <span className="text-[9px] font-bold text-indigo-300 uppercase">amarikalu</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-xs font-black text-indigo-600 telugu-font">రోజువారీ లక్ష్యాలు</span>
              <span className="text-[9px] font-bold text-indigo-300 uppercase">rōjuvārī lakṣyālu</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
