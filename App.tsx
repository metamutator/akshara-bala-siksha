
import React, { useState } from 'react';
import { AppState, UserProgress, SessionItem } from './types';
import Layout from './components/Layout';
import Session from './components/Session';
import { LESSON_DATA } from './constants';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [sessionItems, setSessionItems] = useState<SessionItem[]>([]);
  const [progress, setProgress] = useState<UserProgress>({
    points: 0,
    streak: 1,
    completedItems: []
  });

  const startNewSession = () => {
    const shuffled = [...LESSON_DATA].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 10).map(item => ({
      ...item,
      taskType: (Math.random() > 0.5 ? 'VISUAL' : 'DICTATION') as 'VISUAL' | 'DICTATION'
    }));
    setSessionItems(selected);
    setAppState(AppState.SESSION);
  };

  const handleSessionComplete = (pointsEarned: number) => {
    setProgress(prev => ({
      ...prev,
      points: prev.points + pointsEarned
    }));
    setAppState(AppState.HOME);
  };

  return (
    <Layout progress={progress}>
      {appState === AppState.HOME && (
        <div className="w-full max-w-2xl text-center space-y-12 py-8">
          <div className="space-y-10">
            <div className="flex justify-center">
              <div className="relative group w-full max-w-lg">
                <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-[3.5rem] blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                
                <div className="relative aspect-[16/9] bg-white rounded-[3rem] shadow-2xl flex items-center justify-center overflow-hidden border-8 border-white">
                  <img 
                    src="muggu.jpg" 
                    alt="Muggu" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;                      
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="inline-block px-6 py-2 bg-white rounded-full border border-indigo-100 shadow-sm mb-4">
                <span className="text-sm font-black text-indigo-600 telugu-font">నమస్కారం! • Namaskāram!</span>
              </div>
              <h2 className="text-6xl font-black text-slate-900 leading-tight telugu-font tracking-tight">
                తెలుగు నేర్చుకుందామా?
              </h2>
              <p className="text-indigo-400 text-2xl font-bold italic tracking-wide">
                telugu nērcukundāmā?
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center pt-6">
            <button 
              onClick={startNewSession}
              className="group relative inline-flex flex-col items-center justify-center px-20 py-10 font-black text-white transition-all duration-300 bg-indigo-600 rounded-[3rem] hover:bg-indigo-700 hover:shadow-indigo-300 hover:scale-[1.05] active:scale-95 shadow-2xl shadow-indigo-200"
            >
              <div className="absolute -top-4 -right-4 bg-amber-400 text-slate-900 text-xs px-4 py-1.5 rounded-full border-4 border-white shadow-lg font-black telugu-font animate-bounce">
                సిద్ధమా?
              </div>
              <span className="text-3xl mb-1 flex items-center telugu-font">
                మొదలు పెట్టండి
                <svg className="w-8 h-8 ml-4 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
              <span className="text-sm font-bold text-indigo-200 tracking-[0.3em] uppercase">modalu peṭṭaṇḍi</span>
            </button>
            
            <div className="mt-12 space-y-1">
              <p className="text-slate-600 text-lg font-black telugu-font">
                ఈ రోజు 12 కొత్త మాటలు నేర్చుకుందామా?
              </p>
              <p className="text-slate-300 text-[10px] font-bold uppercase tracking-widest">
                ī rōju 12 kotta māṭalu nērcukundāmā?
              </p>
            </div>
          </div>
        </div>
      )}

      {appState === AppState.SESSION && (
        <Session 
          items={sessionItems}
          onBack={() => setAppState(AppState.HOME)}
          onComplete={handleSessionComplete}
        />
      )}
    </Layout>
  );
};

export default App;
