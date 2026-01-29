
import React, { useState, useRef, useEffect } from 'react';
import { AnalysisResult } from '../types';
import { chatWithAnalyst } from '../services/geminiService';

interface Props {
  context: AnalysisResult;
}

const AnalystChat: React.FC<Props> = ({ context }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: `Analysis complete for ${context.fileName}. How can I help you understand this threat profile?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const response = await chatWithAnalyst(userMsg, context);
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: "Error connecting to analyst node. Please retry." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] border border-white/10 rounded-xl overflow-hidden glass">
      <div className="bg-white/5 p-3 border-b border-white/10 flex items-center justify-between">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Analyst Link 01</h3>
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-xl text-xs leading-relaxed ${
              m.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white/5 border border-white/10 text-slate-300 rounded-bl-none'
            }`}>
              <div className="font-bold text-[8px] uppercase tracking-tighter mb-1 opacity-50">
                {m.role === 'user' ? 'Local Agent' : 'Sentinel AI'}
              </div>
              {m.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 p-3 rounded-xl rounded-bl-none">
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce delay-75"></div>
                <div className="w-1 h-1 bg-slate-500 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-black/40 border-t border-white/10 flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about behaviors, techniques..."
          className="flex-1 bg-transparent border-none outline-none text-xs text-white placeholder:text-slate-600"
        />
        <button 
          onClick={handleSend}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default AnalystChat;
