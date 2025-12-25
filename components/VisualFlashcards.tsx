
import React, { useState, useEffect, useRef } from 'react';
import { LessonItem } from '../types';
import { LESSON_DATA } from '../constants';
// Use verifySpeech instead of verifyPronunciation as per services/gemini.ts
import { generateLessonImage, generateAudio, verifySpeech } from '../services/gemini';

interface Props {
  onComplete: (points: number) => void;
  onBack: () => void;
}

const VisualFlashcards: React.FC<Props> = ({ onComplete, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pointsEarned, setPointsEarned] = useState(0);
  
  const currentItem = LESSON_DATA[currentIndex];
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  useEffect(() => {
    loadItem();
  }, [currentIndex]);

  const loadItem = async () => {
    setLoading(true);
    setImage(null);
    setFeedback(null);
    const imgUrl = await generateLessonImage(currentItem.imagePrompt);
    setImage(imgUrl || `https://picsum.photos/400/400?random=${currentItem.id}`);
    setLoading(false);
  };

  const playPronunciation = async () => {
    const audioData = await generateAudio(currentItem.telugu);
    if (audioData) {
      // Create and play audio. Note: real PCM requires decoding, but here we use data URL for simple UI flow.
      const audio = new Audio(`data:audio/wav;base64,${audioData}`);
      audio.play().catch(e => console.error("Audio playback error:", e));
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];
      mediaRecorder.current.ondataavailable = (e) => audioChunks.current.push(e.data);
      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64 = (reader.result as string).split(',')[1];
          setFeedback("Checking...");
          // Use verifySpeech as exported in services/gemini.ts
          const isCorrect = await verifySpeech(base64, currentItem.telugu);
          if (isCorrect) {
            setFeedback("Correct! 🎉");
            setPointsEarned(p => p + 10);
          } else {
            setFeedback("Keep trying! Listen and say it again.");
          }
        };
      };
      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error(err);
    }
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    setIsRecording(false);
  };

  const nextItem = () => {
    if (currentIndex < LESSON_DATA.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onComplete(pointsEarned);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white rounded-3xl shadow-xl">
      <div className="flex justify-between items-center mb-6">
        <button onClick={onBack} className="text-slate-500 hover:text-slate-800 transition">
          ← Back
        </button>
        <span className="text-sm font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
          {currentIndex + 1} / {LESSON_DATA.length}
        </span>
      </div>

      <div className="aspect-square w-full rounded-2xl bg-slate-100 mb-6 overflow-hidden relative border-4 border-white shadow-inner">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-slate-400 font-medium animate-pulse text-sm">Gemini is drawing...</p>
          </div>
        ) : (
          <img src={image!} alt={currentItem.english} className="w-full h-full object-cover" />
        )}
      </div>

      <div className="text-center space-y-2 mb-8">
        <h2 className="text-3xl font-bold text-slate-800">{currentItem.english}</h2>
        <div className="flex items-center justify-center space-x-3">
          <p className="text-2xl telugu-font text-indigo-700 font-bold">{currentItem.telugu}</p>
          <span className="text-slate-400">|</span>
          <p className="text-xl text-slate-500 italic">({currentItem.transliteration})</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={playPronunciation}
          className="flex items-center justify-center space-x-2 p-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl transition-all active:scale-95"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
          <span className="font-semibold">Listen</span>
        </button>

        <button
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
          className={`flex items-center justify-center space-x-2 p-4 rounded-2xl transition-all active:scale-95 ${
            isRecording ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-200' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-200'
          }`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
          <span className="font-semibold">{isRecording ? 'Listening...' : 'Hold to Speak'}</span>
        </button>
      </div>

      {feedback && (
        <div className={`mt-6 p-4 rounded-xl text-center font-bold animate-bounce ${
          feedback.includes('Correct') ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
        }`}>
          {feedback}
        </div>
      )}

      <div className="mt-8">
        <button
          onClick={nextItem}
          className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-900 transition-all flex items-center justify-center space-x-2"
        >
          <span>Next Item</span>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>
  );
};

export default VisualFlashcards;
