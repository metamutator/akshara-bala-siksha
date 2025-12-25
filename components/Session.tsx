
import React, { useState, useEffect, useRef } from 'react';
import { SessionItem } from '../types';
import { generateLessonImage, generateAudio, verifyInput, verifySpeech } from '../services/gemini';

interface Props {
  items: SessionItem[];
  onComplete: (totalPoints: number) => void;
  onBack: () => void;
}

const Session: React.FC<Props> = ({ items, onComplete, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; subText?: string; success: boolean } | null>(null);
  const [points, setPoints] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  
  const currentItem = items[currentIndex];
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  useEffect(() => {
    loadTask();
  }, [currentIndex]);

  const loadTask = async () => {
    setLoading(true);
    setFeedback(null);
    setUserInput('');
    setImage(null);
    if (currentItem.taskType === 'VISUAL') {
      const img = await generateLessonImage(currentItem.imagePrompt);
      setImage(img || `https://picsum.photos/400/400?random=${currentItem.id}`);
    }
    setLoading(false);
  };

  const playSound = async () => {
    const audio = await generateAudio(currentItem.telugu);
    if (audio) {
      const audioObj = new Audio(`data:audio/wav;base64,${audio}`);
      audioObj.play();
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
          setFeedback({ 
            text: "తనిఖీ చేస్తోంది...", 
            subText: "tanikhī cēstōndi...", 
            success: true 
          });
          const isCorrect = await verifySpeech(base64, currentItem.telugu);
          if (isCorrect) {
            handleSuccess(5);
          } else {
            setFeedback({ 
              text: "మళ్ళీ ప్రయత్నించండి!", 
              subText: "maḷḷī prayatnin̄caṇḍi!", 
              success: false 
            });
          }
        };
      };
      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (err) { console.error(err); }
  };

  const stopRecording = () => {
    mediaRecorder.current?.stop();
    setIsRecording(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    setFeedback({ 
      text: "తనిఖీ చేస్తోంది...", 
      subText: "tanikhī cēstōndi...", 
      success: true 
    });
    const result = await verifyInput(userInput, currentItem.telugu);
    
    if (result.isCorrect) {
      const earned = result.isTeluguScript ? 20 : 10;
      handleSuccess(earned);
    } else {
      setFeedback({ 
        text: "తప్పు! మళ్ళీ ప్రయత్నించండి.", 
        subText: "tappu! maḷḷī prayatnin̄caṇḍi.", 
        success: false 
      });
    }
  };

  const handleSuccess = (earned: number) => {
    setPoints(p => p + earned);
    let successText = "బాగుంది!";
    let successSubText = "bāgundi!";
    
    if (earned === 20) {
      successText = "అద్భుతం!";
      successSubText = "adbhutaṃ!";
    }

    setFeedback({ 
      text: `${successText} +${earned}`, 
      subText: `${successSubText} +${earned}`,
      success: true 
    });
    setTimeout(() => {
      if (currentIndex < items.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        onComplete(points + earned);
      }
    }, 2000);
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-8">
      <div className="flex items-center space-x-6 mb-2">
        <button onClick={onBack} className="text-slate-400 hover:text-indigo-600 flex flex-col items-start transition-colors group">
          <span className="text-sm font-black telugu-font group-hover:translate-x-[-3px] transition-transform">← వెనక్కి</span>
          <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest group-hover:text-indigo-300">venakki</span>
        </button>
        <div className="flex-grow h-4 bg-slate-200 rounded-full overflow-hidden shadow-inner border border-slate-100">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 transition-all duration-1000 ease-out" 
            style={{ width: `${((currentIndex + 1) / items.length) * 100}%` }}
          />
        </div>
        <div className="flex flex-col items-end min-w-[50px]">
          <span className="text-sm font-black text-slate-700">{currentIndex + 1} / {items.length}</span>
        </div>
      </div>

      <div className="bg-white rounded-[4rem] p-12 shadow-2xl border-[12px] border-white relative overflow-hidden">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-black text-slate-800 mb-2 telugu-font">
            {currentItem.taskType === 'VISUAL' ? 'పటాలు' : 'ఉక్తలేఖనం'}
          </h2>
          <p className="text-indigo-400 text-[11px] font-black uppercase tracking-[0.3em]">
            {currentItem.taskType === 'VISUAL' ? 'paṭālu' : 'uktalēkhanaṃ'}
          </p>
        </div>

        {currentItem.taskType === 'VISUAL' ? (
          <div className="aspect-square w-full rounded-[3rem] bg-slate-50 mb-10 overflow-hidden relative shadow-inner border border-slate-100">
            {loading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4 px-8 text-center bg-white">
                <div className="w-16 h-16 border-[8px] border-indigo-50 border-t-indigo-600 rounded-full animate-spin"></div>
                <div className="space-y-1">
                  <p className="text-lg text-slate-700 font-black telugu-font">గీస్తున్నాను. ఆగండి.</p>
                  <p className="text-[10px] text-slate-300 font-black uppercase tracking-widest">gīstunnānu. āgaṇḍi.</p>
                </div>
              </div>
            ) : (
              <img src={image!} className="w-full h-full object-cover animate-in fade-in duration-700" alt="Task" />
            )}
          </div>
        ) : (
          <div className="py-20 flex flex-col items-center space-y-10">
            <button 
              onClick={playSound}
              className="w-32 h-32 bg-white border-[6px] border-indigo-50 text-indigo-600 rounded-full flex items-center justify-center hover:scale-110 transition-all active:scale-95 shadow-2xl shadow-indigo-100/50 group"
            >
              <svg className="w-16 h-16 group-hover:animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
            </button>
            <div className="text-center space-y-2">
              <p className="text-indigo-600 text-xl font-black telugu-font tracking-widest animate-pulse">వినండి</p>
              <p className="text-[11px] text-indigo-300 font-black uppercase tracking-[0.3em]">vinaṇḍi</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-3">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="..."
              className="w-full p-8 rounded-[2.5rem] border-4 border-slate-50 focus:border-indigo-500 focus:ring-8 focus:ring-indigo-50 outline-none text-center text-4xl font-black transition-all placeholder:text-slate-100 bg-slate-50/50 focus:bg-white"
            />
            <div className="flex flex-col items-center leading-tight px-4">
              <p className="text-[11px] text-slate-500 font-black telugu-font text-center">
                తెలుగులో లేదా రోమన్ లిపిలో టైప్ చేయండి, లేదా మైక్ బొమ్మ నొక్కి అనండి.
              </p>
              <p className="text-[9px] text-slate-300 font-bold uppercase tracking-widest text-center mt-1">
                telugulō lēdā rōman lipilō ṭaip cēyaṇḍi, lēdā maik nokki anaṇḍi
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-5 gap-4">
            <button
              type="submit"
              disabled={!userInput.trim() || feedback?.text.includes('తనిఖీ')}
              className="col-span-4 py-7 bg-indigo-600 text-white rounded-[2.5rem] font-black hover:bg-indigo-700 transition shadow-2xl shadow-indigo-200/50 disabled:opacity-50 flex flex-col items-center justify-center leading-tight"
            >
              <span className="text-2xl telugu-font">సరియా ✅ ?</span>
              <span className="text-[11px] font-black text-indigo-200 uppercase tracking-widest mt-1">sariyā ✅ ?</span>
            </button>
            <button
              type="button"
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              className={`flex items-center justify-center rounded-[2.5rem] transition-all shadow-xl ${isRecording ? 'bg-red-500 text-white animate-pulse shadow-red-200' : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border-2 border-slate-100'}`}
            >
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>
            </button>
          </div>
        </form>

        {feedback && (
          <div className={`mt-10 p-8 rounded-[3rem] text-center font-black transition-all transform animate-in slide-in-from-bottom duration-500 shadow-2xl ${feedback.success ? 'bg-green-50 text-green-600 shadow-green-100/30' : 'bg-red-50 text-red-600 shadow-red-100/30'}`}>
            <div className="text-3xl telugu-font">{feedback.text}</div>
            <div className="text-[12px] mt-2 font-black uppercase tracking-widest opacity-60">{feedback.subText}</div>
          </div>
        )}
      </div>
      
      <div className="text-center space-y-2 py-6">
        <div className="flex items-center justify-center space-x-3 text-[11px] font-black text-slate-500 telugu-font">
          <span>తెలుగు లిపి: 20</span>
          <span className="text-slate-300">|</span>
          <span>రోమన్ లిపి: 10</span>
          <span className="text-slate-300">|</span>
          <span>మాటలు: 5</span>
        </div>
        <div className="flex items-center justify-center space-x-3 text-[9px] font-black text-slate-300 uppercase tracking-widest italic">
          <span>telugu lipi: 20</span>
          <span>|</span>
          <span>rōman lipi: 10</span>
          <span>|</span>
          <span>māṭalu: 5</span>
        </div>
      </div>
    </div>
  );
};

export default Session;
