
import React, { useState, useEffect, useRef } from 'react';
import { getSmartAssistantResponse } from '../services/geminiService.ts';

const Assistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'bot' | 'user', text: string}[]>([
    {role: 'bot', text: 'Hi! I’m the CYCLARIX assistant. Ask me about our grading or refurbishment process. For orders, I’ll connect you with our WhatsApp team!'}
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, {role: 'user', text: userMsg}]);
    setIsLoading(true);

    try {
      const botMsg = await getSmartAssistantResponse(userMsg);
      setMessages(prev => [...prev, {role: 'bot', text: botMsg || 'I’m having trouble processing that right now. For the fastest response, please message our team on WhatsApp.'}]);
    } catch (err) {
      setMessages(prev => [...prev, {role: 'bot', text: 'Apologies, our AI service is currently at capacity. Please use our WhatsApp support for all inquiries.'}]);
    } finally {
      setIsLoading(false);
    }
  };

  const supportMessage = encodeURIComponent("Hi CYCLARIX Support Team, I was chatting with your AI assistant and have some specific questions regarding your refurbished electronics and local services.");

  return (
    <div className="fixed bottom-6 right-6 z-[1000] flex flex-col items-end">
      {isOpen && (
        <div className="bg-white w-[350px] sm:w-[400px] h-[550px] mb-6 rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in slide-in-from-bottom-8 duration-500">
          <div className="bg-slate-900 p-6 text-white flex justify-between items-center shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-900 rounded-2xl flex items-center justify-center border border-white/10 shadow-lg">
                <i className="fa-solid fa-robot text-white text-xl"></i>
              </div>
              <div>
                <h4 className="font-black text-sm uppercase tracking-widest">Support Bot</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                  <p className="text-[9px] text-slate-400 uppercase tracking-widest font-black">AI Powered</p>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-3 rounded-2xl transition-all text-slate-400 hover:text-white">
              <i className="fa-solid fa-xmark text-lg"></i>
            </button>
          </div>
          
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-[13px] font-medium leading-relaxed shadow-sm ${
                  m.role === 'user' 
                    ? 'bg-blue-900 text-white rounded-br-none' 
                    : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-100 p-4 rounded-2xl flex gap-1.5 items-center shadow-sm">
                  <div className="w-1.5 h-1.5 bg-blue-900 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-blue-900 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-900 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
          </div>
          
          <div className="p-6 border-t border-slate-100 bg-white shrink-0">
            <div className="flex gap-3">
              <input 
                type="text" 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                onKeyPress={(e) => e.key === 'Enter' && handleSend()} 
                placeholder="Ask about Grading..." 
                className="flex-1 px-5 py-4 bg-slate-100 rounded-2xl text-[13px] font-bold outline-none border-2 border-transparent focus:border-blue-900/10 focus:bg-white transition-all" 
              />
              <button 
                onClick={handleSend} 
                disabled={isLoading || !input.trim()} 
                className="bg-blue-900 text-white w-14 h-14 rounded-2xl flex items-center justify-center hover:bg-blue-800 transition-all disabled:opacity-30 shadow-xl shadow-blue-900/20 active:scale-95"
              >
                <i className="fa-solid fa-paper-plane"></i>
              </button>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2">
              <i className="fa-brands fa-whatsapp text-emerald-500 text-xs"></i>
              <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest text-center">Verified Support: WhatsApp</p>
            </div>
          </div>
        </div>
      )}
      
      <div className="flex flex-col gap-4">
        <a 
          href={`https://wa.me/918340483779?text=${supportMessage}`}
          target="_blank" 
          rel="noreferrer" 
          className="w-16 h-16 bg-emerald-600 text-white rounded-[1.5rem] flex items-center justify-center text-3xl shadow-2xl hover:scale-110 transition-transform duration-300 shadow-emerald-900/20 group relative cursor-pointer" 
          title="Direct WhatsApp"
        >
          <i className="fa-brands fa-whatsapp"></i>
          <span className="absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-slate-900 text-white text-[10px] font-black py-1.5 px-3 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-widest">WhatsApp Support</span>
        </a>
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-2xl shadow-2xl transition-all duration-300 active:scale-90 cursor-pointer ${
            isOpen ? 'bg-white text-slate-900 border border-slate-200' : 'bg-slate-900 text-white hover:scale-110 shadow-slate-900/20'
          }`}
        >
          <i className={`fa-solid ${isOpen ? 'fa-xmark' : 'fa-comment-dots'}`}></i>
        </button>
      </div>
    </div>
  );
};

export default Assistant;
