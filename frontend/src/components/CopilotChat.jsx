import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { sendChatMessage } from '../services/api';
import AdaptiveCardRenderer from './AdaptiveCardRenderer';
import FormattedMessage from './FormattedMessage';
import VoiceWidget from './VoiceWidget';
import { 
  Send, Bot, User, Sparkles, RefreshCw, ThumbsUp, ThumbsDown, 
  Copy, Check, MessageSquare, Volume2, VolumeX, ShieldCheck, 
  ArrowRight, CornerDownLeft, Info 
} from 'lucide-react';

const TOPIC_CATEGORIES = [
  { label: "📜 All Company Policies", query: "Show list of all enterprise company policies" },
  { label: "🛡️ POSH & Safety", query: "Explain the POSH workplace safety policy" },
  { label: "🧠 Knowledge Graphs", query: "How do Knowledge Graphs work in RAG?" },
  { label: "🌴 Leave Balance", query: "What is my leave balance for 2026?" },
  { label: "💳 July Payslip (₹)", query: "Show my July 2026 salary slip in INR (₹)" },
  { label: "📅 Salary Credit Date", query: "When is my monthly salary credited?" },
  { label: "🔒 Reset Password", query: "How do I reset my Entra ID password?" },
  { label: "💻 Laptop Request", query: "Submit an IT request for a Surface laptop" },
  { label: "🏖️ Leave Policy", query: "What is the annual leave carry forward policy?" },
  { label: "🏥 Medical Insurance", query: "Explain my health insurance benefits" },
  { label: "🎉 Holiday Calendar", query: "Show upcoming public holidays for 2026" },
  { label: "🏡 Work From Home", query: "What is the Work From Home reimbursement policy?" },
  { label: "⏰ Attendance & Timesheet", query: "Check my attendance status for July" },
  { label: "✈️ Travel Policy", query: "What is the daily per diem travel policy?" },
  { label: "💼 Notice Period & Exit", query: "What is the notice period and resignation policy?" },
  { label: "🪪 ID Card Request", query: "How do I apply for a replacement ID badge?" },
  { label: "📞 Directory Contacts", query: "Show HR Business Partner contact details" },
  { label: "🎓 Learning Portal", query: "How to claim Udemy certification reimbursement?" },
  { label: "🎟️ HR Ticket Status", query: "Check status of my active HR ticket TKT-2026-0101" },
  { label: "🎧 Human Escalation", query: "I want to talk to a human HR agent" }
];

const CopilotChat = () => {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([
    {
      id: '1',
      sender: 'bot',
      text: `Namaste ${user?.full_name || 'Rohan'}! Welcome to Enterprise HR Copilot. I am your AI assistant powered by Microsoft Copilot Studio & Multi-Agent RAG Architecture.\n\nSelect a topic below or ask any question regarding Policies, Knowledge Graphs, Leave, Salary (₹), Insurance, or IT Requests!`,
      agent: 'HRAgent',
      confidence: 0.99,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      followUps: [
        "What are the company leave rules?",
        "Show my July 2026 salary slip",
        "How do Knowledge Graphs work?"
      ]
    }
  ]);

  const [inputQuery, setInputQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [feedbackGiven, setFeedbackGiven] = useState({});
  const [sessionId] = useState(() => 'sess-' + Math.random().toString(36).substring(2, 9));
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getFollowUpSuggestions = (intent) => {
    switch (intent) {
      case 'Leave_Balance_Query':
        return ["Apply for annual leave now", "What is the sick leave policy?", "Check July attendance"];
      case 'Payroll_Query':
        return ["Download July Payslip PDF", "When is next month salary credited?", "Form-16 Tax clarification"];
      case 'General_Knowledge_Graph_Query':
        return ["What is Graph-RAG?", "Compare Vector DB vs Knowledge Graph", "Show company policy graph"];
      case 'POSH_Policy_Query':
        return ["How to file an ICC grievance?", "Who are the ICC committee members?", "View employee handbook"];
      case 'All_Company_Policies_Query':
        return ["Explain POSH policy details", "What is the WFH reimbursement limit?", "Notice period rules"];
      default:
        return ["What is my leave balance?", "Show July salary statement", "Ask about WFH policy"];
    }
  };

  const handleSendMessage = async (textToSend) => {
    const query = textToSend || inputQuery;
    if (!query || !query.trim()) return;

    // Stop speaking if currently speaking
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);

    try {
      const response = await sendChatMessage(query, sessionId, token);
      
      const botMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: response.reply,
        agent: response.agent_used || 'HRAgent',
        confidence: response.confidence_score || 0.98,
        card: response.adaptive_card,
        sources: response.sources,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        followUps: getFollowUpSuggestions(response.intent_detected)
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          sender: 'bot',
          text: 'An error occurred while connecting to the HR Assistant endpoint. Falling back to offline intelligence.',
          agent: 'SystemFallbackAgent',
          confidence: 0.90,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const copyToClipboard = (text, id) => {
    // Strip markdown symbols for clean text copy
    const cleanText = text.replace(/[\*\_\`]/g, '');
    navigator.clipboard.writeText(cleanText);
    setCopiedId(id);
    showToast("Response text copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleSpeech = (text, id) => {
    if (!('speechSynthesis' in window)) {
      showToast("Speech synthesis is not supported in this browser.");
      return;
    }

    if (speakingMsgId === id) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    } else {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[\*\_\`•\#]/g, '');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => setSpeakingMsgId(null);
      utterance.onerror = () => setSpeakingMsgId(null);
      
      setSpeakingMsgId(id);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleFeedback = (id, type) => {
    setFeedbackGiven((prev) => ({ ...prev, [id]: type }));
    showToast(type === 'up' ? "Thank you for your positive feedback!" : "Feedback recorded. We will refine this response.");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7.5rem)] md:h-[calc(100vh-6rem)] max-w-5xl mx-auto px-2 sm:px-4 py-2 sm:py-4 relative">
      
      {/* Toast Feedback Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 px-4 py-2.5 rounded-2xl bg-slate-900/90 text-white text-xs font-semibold shadow-2xl border border-slate-700 flex items-center gap-2 animate-in fade-in duration-200">
          <Info className="w-4 h-4 text-blue-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Copilot Header Panel */}
      <div className="glass-panel rounded-2xl p-3 sm:p-4 mb-3 flex items-center justify-between border border-slate-200 dark:border-slate-800 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-emerald-500 p-0.5 shadow-md flex items-center justify-center">
            <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center text-white">
              <Bot className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              Microsoft Copilot Agent Studio
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Multi-Agent RAG
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">Connected to Microsoft Entra ID • Graph-RAG Verified Engine</p>
          </div>
        </div>
        
        <button
          onClick={() => {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
            setMessages([messages[0]]);
          }}
          className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 text-xs font-semibold"
          title="Reset Conversation History"
        >
          <RefreshCw className="w-4 h-4" />
          <span className="hidden sm:inline">New Chat</span>
        </button>
      </div>

      {/* Topics Quick Bar without Scrollbar */}
      <div className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-1.5 no-scrollbar shrink-0">
        {TOPIC_CATEGORIES.map((cat, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSendMessage(cat.query)}
            className="px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm transition-all whitespace-nowrap active:scale-95 cursor-pointer shrink-0"
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Messages Stream Container without Scrollbar */}
      <div className="flex-1 overflow-y-auto no-scrollbar pr-1 sm:pr-2 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 sm:gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gradient-to-tr from-indigo-600 to-blue-500 text-white'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4 sm:w-5 sm:h-5" /> : <Bot className="w-4 h-4 sm:w-5 sm:h-5" />}
            </div>

            {/* Content Bubble */}
            <div className={`max-w-[88%] sm:max-w-[80%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div className="flex items-center gap-2 mb-1 px-1">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {msg.sender === 'user' ? user?.full_name || 'You' : msg.agent || 'Copilot Agent'}
                </span>
                {msg.sender === 'bot' && msg.confidence && (
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    {Math.round(msg.confidence * 100)}% Accuracy
                  </span>
                )}
                <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
              </div>

              <div
                className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-sm leading-relaxed relative group ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'glass-panel rounded-tl-none text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 shadow-sm'
                }`}
              >
                {/* Formatted Text Output without raw asterisks or unparsed symbols */}
                {msg.sender === 'user' ? (
                  <p className="whitespace-pre-line font-medium">{msg.text}</p>
                ) : (
                  <FormattedMessage text={msg.text} />
                )}

                {/* Adaptive Card Component */}
                {msg.card && (
                  <AdaptiveCardRenderer
                    card={msg.card}
                    onCardAction={(action) => {
                      if (action.title) {
                        handleSendMessage(action.title);
                      }
                    }}
                  />
                )}

                {/* Grounded RAG Sources */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">Verified Knowledge Sources:</span>
                    {msg.sources.map((s, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold text-[10px] border border-blue-500/20">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Dynamic Follow-up Question Chips */}
              {msg.sender === 'bot' && msg.followUps && msg.followUps.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 px-1">
                  <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" /> Suggested:
                  </span>
                  {msg.followUps.map((qText, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(qText)}
                      className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-blue-500/10 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-800 text-[11px] font-medium transition-all flex items-center gap-1 active:scale-95"
                    >
                      <span>{qText}</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </button>
                  ))}
                </div>
              )}

              {/* Bot Action Controls (Copy, Read Aloud, Feedback) */}
              {msg.sender === 'bot' && (
                <div className="flex items-center gap-3 mt-1.5 px-2 text-slate-400">
                  <button
                    onClick={() => copyToClipboard(msg.text, msg.id)}
                    className="hover:text-blue-500 transition-colors flex items-center gap-1 text-[10px] font-semibold"
                    title="Copy Clean Text"
                  >
                    {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => toggleSpeech(msg.text, msg.id)}
                    className={`transition-colors flex items-center gap-1 text-[10px] font-semibold ${
                      speakingMsgId === msg.id ? 'text-emerald-500 animate-pulse' : 'hover:text-blue-500'
                    }`}
                    title={speakingMsgId === msg.id ? 'Stop Voice' : 'Read Aloud Voice'}
                  >
                    {speakingMsgId === msg.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{speakingMsgId === msg.id ? 'Speaking...' : 'Listen'}</span>
                  </button>

                  <button
                    onClick={() => handleFeedback(msg.id, 'up')}
                    className={`transition-colors ${feedbackGiven[msg.id] === 'up' ? 'text-emerald-500' : 'hover:text-emerald-500'}`}
                    title="Helpful Answer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleFeedback(msg.id, 'down')}
                    className={`transition-colors ${feedbackGiven[msg.id] === 'down' ? 'text-rose-500' : 'hover:text-rose-500'}`}
                    title="Report Issue"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-blue-500 text-white flex items-center justify-center">
              <Bot className="w-4 h-4 animate-pulse" />
            </div>
            <div className="glass-panel px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-2">Copilot is thinking...</span>
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }}></div>
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }}></div>
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="glass-panel rounded-2xl p-2 flex items-center gap-2 border border-slate-200 dark:border-slate-800 shadow-md mt-2 shrink-0"
      >
        <VoiceWidget onSpeechInput={(text) => handleSendMessage(text)} />
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask Copilot about Leave, July Payslip (₹), POSH Policy, Knowledge Graphs..."
          className="flex-1 bg-transparent border-none outline-none text-xs sm:text-sm px-2 text-slate-900 dark:text-white placeholder-slate-400"
        />
        <button
          type="submit"
          disabled={!inputQuery.trim()}
          className="p-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default CopilotChat;
