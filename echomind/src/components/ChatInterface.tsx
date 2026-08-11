import { useState } from 'react';
import { Send, Bot, User, X } from 'lucide-react';
import { chatWithDocument, type Message } from '../services/ai';
import { searchRelevantChunks } from '../services/retrieval';
import { buildRAGPrompt } from '../services/promptBuilder';
import type { Document } from '../db/database';

interface ChatInterfaceProps {
  document: Document;
  onClose: () => void;
}

export const ChatInterface = ({ document, onClose }: ChatInterfaceProps) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      if (!document.id) throw new Error("Document ID missing");
      
      const relevantChunks = await searchRelevantChunks(input, document.id);
      
      const finalPrompt = buildRAGPrompt(input, relevantChunks);

      console.log("--- RAG CONTEXT SENT TO AI ---");
      console.log(finalPrompt);
      console.log("------------------------------");

      const answer = await chatWithDocument("", finalPrompt, messages);
      
      const aiMsg = { role: 'assistant' as const, content: answer };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Error: Could not connect to AI." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full md:w-[500px] bg-slate-900 border-l border-slate-700 shadow-2xl flex flex-col z-50">
      <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
        <div className="flex items-center gap-2">
          <Bot className="text-blue-400" />
          <div>
            <h3 className="font-bold text-slate-100">Chatting with...</h3>
            <p className="text-xs text-slate-400 truncate w-48">{document.title}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-full transition-colors">
          <X size={20} className="text-slate-400" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-slate-500 mt-10">
            <p>Ask anything about this document.</p>
          </div>
        )}
        
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0 ${
              msg.role === 'user' ? 'bg-blue-600' : 'bg-slate-700'
            }`}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={`p-3 rounded-lg max-w-[80%] text-sm ${
              msg.role === 'user' ? 'bg-blue-600/20 border border-blue-500/30' : 'bg-slate-800 border border-slate-700'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3">
            <div className="p-2 rounded-full h-8 w-8 bg-slate-700 flex items-center justify-center">
              <Bot size={16} />
            </div>
            <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg animate-pulse">
              Thinking...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-700 bg-slate-800/30">
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500 transition-colors"
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          <button 
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="p-2 bg-blue-600 rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};