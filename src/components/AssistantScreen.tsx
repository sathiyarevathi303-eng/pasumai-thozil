import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Send, Volume2, VolumeX, Loader2, Trash2, ImagePlus, X } from 'lucide-react';
import { AssistantMessage, CropRecord, Language, PlantDiagnosis, WeatherResponse } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { ECO_I18N } from '../lib/ecoI18n';

const CHAT_STORAGE_KEY = 'pasumai_thozhil_assistant_history_v1';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface AssistantScreenProps {
  lang: Language;
  weather: WeatherResponse | null;
  crops: CropRecord[];
}

export function AssistantScreen({ lang, weather, crops }: AssistantScreenProps) {
  const t = TRANSLATIONS[lang];
  const et = ECO_I18N[lang];
  const [messages, setMessages] = useState<AssistantMessage[]>(() => {
    try {
      const saved = localStorage.getItem(CHAT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed as AssistantMessage[];
      }
    } catch {
      // ignore
    }
    return [
      {
        id: 'welcome',
        role: 'assistant',
        text: t.voice.welcome,
        timestamp: new Date().toISOString(),
      },
    ];
  });
  const [input, setInput] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setAttachedImage(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if ((!clean && !attachedImage) || loading) return;

    const userText = clean || (lang === 'ta' ? 'இந்த பயிர் படத்தை ஆய்வு செய்யவும்.' : lang === 'hi' ? 'इस फसल फोटो की जांच करें।' : 'Analyze this crop photo.');
    const userMsg: AssistantMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: attachedImage ? `📷 ${userText}` : userText,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    const currentImage = attachedImage;
    setAttachedImage(null);
    setLoading(true);

    try {
      if (currentImage) {
        const resp = await fetch('/api/analyze-plant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageBase64: currentImage, mimeType: 'image/jpeg', language: lang }),
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Image analysis error');
        const diag = data as PlantDiagnosis;
        const summary = [
          `${diag.plantName} — ${diag.diseaseName} (${diag.confidencePercent}%, ${diag.severity})`,
          diag.description,
          diag.expertAdvice,
        ]
          .filter(Boolean)
          .join('\n\n');
        setMessages((prev) => [
          ...prev,
          { id: `a_${Date.now()}`, role: 'assistant', text: summary, timestamp: new Date().toISOString() },
        ]);
        return;
      }

      const alertSummary = weather?.alerts?.length
        ? ` | Alerts: ${weather.alerts.map((a) => a.title).join('; ')}`
        : '';
      const weatherContext = weather
        ? `${weather.location.placeName}, ${Math.round(weather.current.temperature)}°C, rain probability ${weather.today.rainProbMax}%, humidity ${weather.current.humidity}%${alertSummary}`
        : undefined;
      const cropsContext = crops.length
        ? crops
            .map((c) => `${c.name} (${c.sowingDate}, ${c.fieldSize} ${c.fieldUnit}, ${c.status || 'active'})`)
            .join('; ')
        : undefined;

      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          language: lang,
          weatherContext,
          cropsContext,
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Assistant error');
      const replyMsg: AssistantMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, replyMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: err instanceof Error ? err.message : 'Unable to reach AI assistant.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    if (listening && recRef.current) {
      recRef.current.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setMessages((prev) => [
        ...prev,
        { id: `mic_${Date.now()}`, role: 'assistant', text: t.voice.micUnsupported, timestamp: new Date().toISOString() },
      ]);
      return;
    }
    const rec = new SR();
    rec.lang = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript || '';
      if (transcript) void sendMessage(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const toggleSpeak = (msg: AssistantMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === msg.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(msg.text);
    utter.lang = lang === 'ta' ? 'ta-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
    utter.onend = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  };

  const handleClear = () => {
    const fresh: AssistantMessage[] = [
      { id: 'welcome', role: 'assistant', text: t.voice.welcome, timestamp: new Date().toISOString() },
    ];
    setMessages(fresh);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-120px)] max-w-4xl flex-col px-4 pt-4 pb-2">
      <div className="flex items-center justify-between gap-2 pb-3">
        <div>
          <h1 className="text-xl font-bold text-forest-950">{t.voice.title}</h1>
          <p className="text-xs text-forest-900/65">
            {t.voice.subtitle} · {et.assistant.historySavedLocally}
          </p>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-mint-50 px-3 text-xs font-semibold text-forest-900 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>{t.voice.clearChat}</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 rounded-3xl bg-white/85 p-4 soft-card-sm">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-forest-900 text-white'
                  : 'bg-mint-50 text-forest-950'
              }`}
            >
              {m.text}
            </div>
            {m.role === 'assistant' && (
              <button
                type="button"
                onClick={() => toggleSpeak(m)}
                className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-forest-900/65 hover:text-forest-950 cursor-pointer"
              >
                {speakingId === m.id ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{speakingId === m.id ? t.voice.stopSpeaking : t.voice.readAloud}</span>
              </button>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-forest-900/70">
            <Loader2 className="h-4 w-4 animate-spin text-leaf-600" />
            <span>{t.voice.thinking}</span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {attachedImage && (
        <div className="mt-2 flex items-center gap-2 rounded-2xl bg-mint-50 p-2">
          <img src={attachedImage} alt="Attached crop" className="h-12 w-12 rounded-xl object-cover" />
          <span className="flex-1 text-xs text-forest-900/80">{et.assistant.photoPromptPlaceholder}</span>
          <button
            type="button"
            onClick={() => setAttachedImage(null)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-forest-900 cursor-pointer"
            aria-label={et.assistant.removePhoto}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {t.voice.examples.map((ex, i) => (
          <button
            key={i}
            type="button"
            onClick={() => void sendMessage(ex)}
            className="rounded-xl bg-white px-2.5 py-1.5 text-[11px] font-medium text-forest-900 shadow-xs hover:bg-mint-50 cursor-pointer"
          >
            {ex}
          </button>
        ))}
      </div>

      <input ref={fileRef} type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="mt-3 flex items-center gap-2 pb-16"
      >
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
          aria-label={et.assistant.uploadPhoto}
        >
          <ImagePlus className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={toggleListening}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition cursor-pointer ${
            listening ? 'bg-red-600 text-white' : 'bg-mint-100 text-forest-900'
          }`}
          aria-label={t.voice.tapToSpeak}
        >
          {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={listening ? t.voice.listening : attachedImage ? et.assistant.photoPromptPlaceholder : t.voice.placeholder}
          className="min-h-[44px] flex-1 rounded-xl border border-forest-900/15 bg-white px-3.5 text-sm focus:border-forest-900 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || (!input.trim() && !attachedImage)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-white disabled:opacity-50 cursor-pointer"
          aria-label={t.voice.send}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
