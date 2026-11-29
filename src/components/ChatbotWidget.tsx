import {FormEvent, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Bot, Send, Sprout, X} from 'lucide-react';
import {PageId} from '../types';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
}

interface ChatbotWidgetProps {
  onNavigate: (page: PageId) => void;
}

const INITIAL_GREETING =
  'Bonjour et bienvenue sur SEN AGRICOLE ! Je suis votre agent IA dédié. Vous cherchez des fruits, des légumes, un producteur ou vous souhaitez vendre vos récoltes ? Posez-moi votre question.';

const QUICK_PROMPTS = [
  'Comment acheter des produits ?',
  'Comment devenir vendeur ?',
  'Quels sont les modes de paiement ?',
  'Où se situe SEN AGRICOLE ?',
];

export function ChatbotWidget({onNavigate}: ChatbotWidgetProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {id: 'welcome', sender: 'bot', text: INITIAL_GREETING},
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiMode, setAiMode] = useState<'unknown' | 'gemini' | 'demo'>('unknown');

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({message: trimmed}),
      });
      const data = await res.json();
      if (data.mode === 'gemini') setAiMode('gemini');
      else setAiMode('demo');

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text:
          data.reply ||
          'Je rencontre une difficulté passagère. Réessayez dans un instant ou contactez notre service client.',
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-err-${Date.now()}`,
          sender: 'bot',
          text: 'Connexion interrompue avec le serveur. Veuillez réessayer dans quelques secondes.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 sm:bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Agent IA SEN AGRICOLE"
            initial={{opacity: 0, y: 12, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.96}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-96 max-h-[72vh] bg-white rounded-2xl border border-[#174C35]/15 shadow-2xl flex flex-col overflow-hidden origin-bottom-right"
          >
          {/* Chat Header */}
          <div className="px-4 py-3.5 bg-[#174C35] text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Sprout className="w-4 h-4 text-[#E7A94B]" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">
                  Agent IA SEN AGRICOLE
                </p>
                <p className="text-[11px] text-[#E7A94B] truncate">
                  {aiMode === 'gemini'
                    ? 'Intelligence artificielle active'
                    : 'Assistant intelligent · Catalogue & Conseils'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer l'agent IA"
              className="p-1.5 rounded-lg text-white/80 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F5F2E8]/60">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{opacity: 0, y: 6}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.18}}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#174C35] text-white'
                      : 'bg-white border border-[#174C35]/10 text-[#174C35]'
                  }`}
                >
                  {msg.text}
                </div>
              </motion.div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2 rounded-xl bg-white border border-[#174C35]/10 text-xs text-[#2C4A3B]/80">
                  L’agent IA rédige sa réponse...
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="px-3 py-2 bg-white border-t border-[#174C35]/10 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="px-2.5 py-1 rounded-lg border border-[#174C35]/12 bg-[#F5F2E8] text-[11px] font-medium text-[#174C35] whitespace-nowrap hover:bg-[#79A85A]/25 cursor-pointer shrink-0 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Catalog Shortcut bar */}
          <div className="px-3.5 py-2 bg-[#F5F2E8]/70 border-t border-[#174C35]/10 flex items-center justify-between text-[11px]">
            <button
              type="button"
              onClick={() => {
                onNavigate('produits');
                setOpen(false);
              }}
              className="font-semibold text-[#174C35] hover:text-[#79A85A] transition-colors cursor-pointer"
            >
              Explorer le catalogue →
            </button>
            <button
              type="button"
              onClick={() => {
                onNavigate('vendeur');
                setOpen(false);
              }}
              className="font-semibold text-[#174C35] hover:text-[#79A85A] transition-colors cursor-pointer"
            >
              Vendre mes récoltes →
            </button>
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-[#174C35]/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Posez votre question à l’agent IA..."
              aria-label="Message à l'agent IA"
              className="flex-1 px-3 py-2 min-h-[38px] rounded-xl border border-[#174C35]/15 bg-[#F5F2E8]/40 text-sm text-[#174C35] placeholder:text-[#2C4A3B]/55 focus:bg-white focus:outline-none focus:border-[#174C35]"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Envoyer le message"
              className="p-2.5 rounded-xl bg-[#174C35] text-white hover:bg-[#113A28] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Standalone Floating AI Agent Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Ouvrir Agent IA SEN AGRICOLE"
        className="inline-flex items-center gap-2.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#174C35] hover:bg-[#113A28] text-white text-sm font-semibold shadow-[0_10px_24px_-6px_rgba(23,76,53,0.45)] border border-white/15 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
      >
        <Bot className="w-5 h-5 text-[#E7A94B] shrink-0" />
        <span className="whitespace-nowrap">Assistant IA</span>
      </button>
    </div>
  );
}
