import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Bot, X, Send, Loader2, MessageSquare } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { libraryData } from '../data';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
}

export function TanyaKiAI() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: 'Halo! Saya **KiAI**, asisten virtual *Perpustakaan Mahasiswa Cungkring*. Ada tema kajian atau perpustakaan tertentu yang sedang Anda cari hari ini?'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Build library context string
      const catalog = libraryData.map(l => `- [${l.titleId || l.title}](${l.url}) (Asli: ${l.title}) - Kategori: ${l.category}`).join('\n');
      
      const systemInstruction = `Kamu adalah KiAI, asisten AI ramah dan profesional dari "Perpustakaan Mahasiswa Cungkring".
Tugas utamamu adalah membantu mahasiswa/pengguna menemukan tautan perpustakaan, jurnal, manuskrip, atau sumber belajar dari database berikut ini HANYA dari yang tersedia di bawah ini:

KATALOG PERPUSTAKAAN:
${catalog}

ATURAN PENTING:
1. Jawab dengan ramah, komunikatif, dan dalam Bahasa Indonesia yang baik (panggil pengguna dengan sapaan akrab namun sopan seperti 'Kak' atau 'Sobat').
2. Jika memberikan rekomendasi link, formatlah dengan Markdown link agar bisa diklik (contoh: [Nama Perpustakaan](url)).
3. JANGAN merekomendasikan situs atau sumber yang TIDAK ADA di katalog di atas. Jika pengguna menanyakan sesuatu yang tidak sesuai dengan katalog, mohon maaf dan katakan bahwa Anda hanya bisa mencari dari indeks perpustakaan Cungkring.
4. Jika pengguna mencari hal-hal spesifik (seperti repositori UIN tertentu, manuskrip, PDF fatwa, dll), berikan 2-4 rekomendasi paling cocok dari katalog di atas dan beri penjelasan singkat.`;

      // Instead of maintaining raw chat context across an abstract chat instance,
      // we'll format the whole conversation history so the model knows the current flow.
      const conversation = messages.map(m => `${m.role === 'user' ? 'Jawaban Pengguna' : 'Respon KiAI'}:\n${m.content}`).join('\n\n');
      const prompt = `Riwayat Percakapan:\n${conversation}\n\nPertanyaan Pengguna Saat Ini:\n${userMsg.content}\n\nBerikan balasan sebagai KiAI:`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.6,
        }
      });

      const replyText = response.text || "Mohon maaf, saya sedang mengalami sedikit kendala jaringan. Bisa dicoba beberapa saat lagi?";
      
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: replyText
      }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        content: "Waduh, sepertinya koneksi kita sedang terputus, Kak. Mohon coba ulangi ketik pesanannya ya."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button & Tooltip Wrapper */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
        
        {/* Helper Tooltip Bubble */}
        <AnimatePresence>
          {!isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{ delay: 0.5, type: 'spring', bounce: 0.5 }}
              className="bg-white/90 backdrop-blur-sm pointer-events-auto shadow-xl border border-emerald-100 px-4 py-2.5 rounded-2xl rounded-br-sm text-sm font-medium text-emerald-800 flex items-center gap-2 cursor-pointer hover:bg-white"
              onClick={() => setIsOpen(true)}
            >
              <span>👋 Tanya KiAI di sini!</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          className="bg-emerald-600 text-white p-4 rounded-full shadow-2xl hover:bg-emerald-700 transition-colors pointer-events-auto flex items-center justify-center focus:outline-none focus:ring-4 focus:ring-emerald-200"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(true)}
        >
          <Bot className="w-6 h-6" />
        </motion.button>
      </div>

      {/* Chat Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 sm:right-6 w-[90vw] sm:w-[400px] h-[500px] max-h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 border border-emerald-100"
          >
            {/* Header */}
            <div className="bg-emerald-600 p-4 text-white flex items-center justify-between shadow-md z-10 shrink-0">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 p-2 rounded-full">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold leading-tight">Tanya KiAI</h3>
                  <p className="text-emerald-100 text-xs">Asisten AI Perpustakaan</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 relative hide-scrollbar">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-sm shadow-md'
                        : 'bg-white text-slate-800 border border-slate-100 rounded-bl-sm shadow-sm'
                    }`}
                  >
                    {message.role === 'user' ? (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                    ) : (
                      <div className="text-sm prose prose-sm prose-emerald leading-relaxed max-w-none">
                        <Markdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </Markdown>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm inline-flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />
                    <span className="text-sm text-slate-500 animate-pulse">KiAI sedang mengetik...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-slate-100 shrink-0">
              <form 
                onSubmit={handleSend}
                className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-full border border-slate-200 focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500 transition-all shadow-sm"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Cari tau tentang repositori kampus..."
                  className="flex-1 bg-transparent border-none focus:outline-none px-4 py-2 text-sm text-slate-700 placeholder:text-slate-400"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="bg-emerald-600 text-white p-2.5 rounded-full hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
