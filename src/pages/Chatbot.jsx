import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Send, Bot, User, Loader2 } from 'lucide-react';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I'm your AI farming assistant. How can I help you today?", sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userMessage = { id: Date.now(), text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    
    if (!ai) {
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          id: Date.now(), 
          text: "API Key not found. Please add VITE_GEMINI_API_KEY to your .env file to enable my real AI brain.", 
          sender: 'bot',
          isError: true
        }]);
        setLoading(false);
      }, 1000);
      return;
    }

    try {
      // Basic context setup, keeping simple for this demo
      const prompt = `You are Agriguide, an expert AI farming assistant. 
Keep answers concise, helpful, and focused on agriculture, crops, irrigation, or farming. 
The user asks: ${userMessage.text}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        text: response.text, 
        sender: 'bot' 
      }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { 
        id: Date.now(), 
        text: "Sorry, I ran into an error connecting to my AI brain. Check your API key or connection.", 
        sender: 'bot',
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 12rem)', padding: '0' }}>
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Bot className="text-primary" size={28} />
        <h2 style={{ margin: 0 }}>Agriguide Assistant</h2>
      </div>
      
      <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {messages.map(msg => (
          <div key={msg.id} style={{
            display: 'flex', 
            gap: '1rem',
            alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            maxWidth: '80%'
          }}>
            {msg.sender === 'bot' && <div style={{ background: msg.isError ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', padding: '0.5rem', borderRadius: '50%', height: 'fit-content' }}><Bot size={20} style={{ color: msg.isError ? '#ef4444' : 'var(--color-primary)' }}/></div>}
            
            <div style={{
              background: msg.sender === 'user' ? 'var(--color-primary)' : 'var(--color-surface)',
              color: msg.sender === 'user' ? 'white' : (msg.isError ? '#ef4444' : 'var(--color-text)'),
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              border: msg.sender === 'bot' ? (msg.isError ? '1px solid #ef4444' : '1px solid var(--color-border)') : 'none',
              boxShadow: 'var(--shadow-sm)'
            }}>
              {msg.text}
            </div>
            
            {msg.sender === 'user' && <div style={{ background: 'var(--color-bg)', border: '1px solid var(--color-border)', padding: '0.5rem', borderRadius: '50%', height: 'fit-content' }}><User size={20} className="text-muted"/></div>}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: 'flex-start', background: 'var(--color-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-muted)' }}>
            <Loader2 size={16} className="spinner" /> Thinking...
          </div>
        )}
      </div>
      
      <div style={{ padding: '1.5rem', borderTop: '1px solid var(--color-border)' }}>
        <form onSubmit={handleSend} style={{ display: 'flex', gap: '1rem' }}>
          <input 
            type="text" 
            className="form-control" 
            placeholder="Ask about crops, fertilizers, weather..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1rem' }} disabled={loading}>
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chatbot;
