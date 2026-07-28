import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';

const VoiceWidget = ({ onSpeechInput }) => {
  const [isListening, setIsListening] = useState(false);
  const [isTtsActive, setIsTtsActive] = useState(true);

  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition is supported in Chrome/Edge browsers.");
      return;
    }
    
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.start();

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        onSpeechInput(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };
    }
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        onClick={toggleListening}
        className={`p-2 rounded-xl border transition-all ${
          isListening
            ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
        }`}
        title={isListening ? "Listening... Speak now" : "Speech-to-Text Voice Input"}
      >
        {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
      </button>

      <button
        type="button"
        onClick={() => setIsTtsActive(!isTtsActive)}
        className={`p-2 rounded-xl border transition-all ${
          isTtsActive
            ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
        }`}
        title="Toggle Audio Text-To-Speech Output"
      >
        {isTtsActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
      </button>
    </div>
  );
};

export default VoiceWidget;
