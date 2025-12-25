
import React, { useState, useEffect } from 'react';
import { LESSON_DATA } from '../constants';
// Use verifyInput instead of checkTransliteration as per services/gemini.ts
import { generateAudio, verifyInput } from '../services/gemini';

interface Props {
  onComplete: (points: number) => void;
  onBack: () => void;
}

const AudioQuiz: React.FC<Props> = ({ onComplete, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [points, setPoints] = useState(0);
  const [mode, setMode] = useState<'script' | 'transliteration'>('transliteration');

  const currentItem = LESSON_DATA[currentIndex];

  const playAudio = async () => {
    const audioData = await generateAudio(currentItem.telugu);
    if (audioData) {
      // Create and play audio using data URL
      const audio = new Audio(`data:audio/wav;base64,${audioData}`);
      audio.play().catch(e => console.error("Audio playback error:", e));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    setFeedback('Checking...');
    // verifyInput returns an object: { isCorrect, isTeluguScript }
    const { isCorrect } = await verifyInput(userInput, currentItem.telugu);
    
    if (isCorrect) {
      setFeedback('Correct! 🌟');
      setPoints(p => p + 15);
      setTimeout(() => {
        if (currentIndex < LESSON_DATA.length - 1) {
          setCurrentIndex(currentIndex + 1);
          setUserInput('');
          setFeedback(null);
        } else {
          onComplete(points + 15);
        }
      }, 1500);
    } else {
      setFeedback('Not quite. Try again!');
    }
  };

  return (
    <div className="max-w-xl mx-auto p-8 bg-white rounded-3xl shadow-xl">
      <div className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800">← Back</button>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setMode('transliteration')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${mode === 'transliteration' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
          >
            English ABC
          </button>
          <button 
            onClick={() => setMode('script')}
            className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${mode === 'script' ? 'bg-white shadow text-indigo-600' : 'text-slate-500'}`}
          >
            తెలుగు
          </button>
        </div>
      </div>

      <div className="text-center mb-12">
        <div className="mb-6 inline-block p-6 rounded-full bg-indigo-50 text-indigo-600 animate-pulse">
           <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Listen & Type</h2>
        <p className="text-slate-500">Play the audio and type what you hear</p>
        
        <button 
          onClick={playAudio}
          className="mt-6 px-8 py-3 bg-indigo-600 text-white rounded-full font-bold shadow-lg hover:bg-indigo-700 transition active:scale-95"
        >
          Play Audio
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Your Answer</label>
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={mode === 'script' ? 'Type in Telugu...' : 'Type the transliteration...'}
            className={`w-full p-4 rounded-2xl border-2 transition focus:ring-4 focus:ring-indigo-100 outline-none text-xl ${
              mode === 'script' ? 'telugu-font' : ''
            } ${feedback?.includes('Correct') ? 'border-green-500 bg-green-50' : 'border-slate-200 focus:border-indigo-500'}`}
          />
        </div>

        <button
          type="submit"
          disabled={!userInput.trim()}
          className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-900 transition disabled:opacity-50"
        >
          Check Answer
        </button>
      </form>

      {feedback && (
        <div className={`mt-6 p-4 rounded-xl text-center font-bold ${
          feedback.includes('Correct') ? 'text-green-600' : 'text-amber-600'
        }`}>
          {feedback}
        </div>
      )}

      {mode === 'script' && (
        <div className="mt-8 p-4 bg-slate-50 rounded-xl">
          <p className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Quick Hint: Characters</p>
          <div className="flex flex-wrap gap-2">
            {['అ', 'ఆ', 'ఇ', 'ఈ', 'ఉ', 'ఊ', 'క', 'ఖ', 'గ', 'ఘ'].map(char => (
              <span key={char} className="px-2 py-1 bg-white border border-slate-200 rounded text-lg telugu-font cursor-pointer hover:bg-slate-100">
                {char}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioQuiz;
