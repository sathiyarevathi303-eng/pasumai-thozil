import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  X,
  Send,
  Volume2,
  Square,
  Trash2,
  Loader2,
} from 'lucide-react';
import { AssistantMessage, CropRecord, Language, WeatherResponse } from '../types';
import { TRANSLATIONS } from '../lib/i18n';
import { describeWeatherCode } from '../lib/weatherUtils';

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceAssistantProps {
  lang: Language;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  weather: WeatherResponse | null;
  crops: CropRecord[];
}

function getSpeechLang(lang: Language): string {
  if (lang === 'ta') return 'ta-IN';
  if (lang === 'hi') return 'hi-IN';
  return 'en-IN';
}

export function VoiceAssistant({
  lang,
  isOpen,
  onOpen,
  onClose,
  weather,
  crops,
}: VoiceAssistantProps) {
  const t = TRANSLATIONS[lang];
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? (
          window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionInstance;
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).SpeechRecognition ||
        (
          window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
          }
        ).webkitSpeechRecognition
      : undefined;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  const speakText = (text: string, id: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSpeechLang(lang);
    utterance.rate = 0.96;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (matched) {
      utterance.voice = matched;
    }

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const buildWeatherContext = () => {
    if (!weather) return '';
    return `${weather.location.placeName}: ${Math.round(weather.current.temperature)}°C, ${
      describeWeatherCode(weather.current.weatherCode, 'en').label
    }, Humidity ${weather.current.humidity}%, Rain prob ${weather.today.rainProbMax}%, Rainfall ${weather.today.rainSum.toFixed(1)}mm, Wind ${Math.round(weather.current.windSpeed)} km/h.`;
  };

  const buildCropsContext = () => {
    if (crops.length === 0) return '';
    return crops
      .slice(0, 5)
      .map((c) => `${c.name} (${c.variety}, sown ${c.sowingDate})`)
      .join('; ');
  };

  const sendQuestion = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    stopSpeaking();
    const userMsg: AssistantMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText('');
    setLoading(true);
    setMicError(null);

    try {
      const resp = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: lang,
          weatherContext: buildWeatherContext(),
          cropsContext: buildCropsContext(),
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Assistant request failed.');
      }

      const replyMsg: AssistantMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, replyMsg]);
      speakText(data.reply, replyMsg.id);
    } catch (err) {
      const errMsg: AssistantMessage = {
        id: `e_${Date.now()}`,
        role: 'assistant',
        text: err instanceof Error ? err.message : 'Unable to reach AI assistant.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    setMicError(null);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    if (!SpeechRecognitionCtor) {
      setMicError(t.voice.micUnsupported);
      return;
    }

    stopSpeaking();
    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = getSpeechLang(lang);
      recognition.interimResults = true;
      recognition.continuous = false;

      let latestTranscript = '';

      recognition.onresult = (event) => {
        const parts: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          parts.push(event.results[i][0].transcript);
        }
        latestTranscript = parts.join(' ').trim();
        setInputText(latestTranscript);
      };

      recognition.onerror = (event) => {
        setListening(false);
        if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setMicError(t.voice.micUnsupported);
        }
      };

      recognition.onend = () => {
        setListening(false);
        if (latestTranscript.trim()) {
          void sendQuestion(latestTranscript);
        }
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setMicError(t.voice.micUnsupported);
    }
  };

  return (
    <>
      {/* Floating microphone button present on ALL main screens */}
      <button
        type="button"
        onClick={onOpen}
        aria-label={t.voice.buttonLabel}
        title={t.voice.buttonLabel}
        className="fixed right-4 bottom-20 z-30 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-forest-900 text-white shadow-[0_10px_28px_-6px_rgba(20,83,45,0.55)] ring-4 ring-white/85 transition hover:bg-forest-800 hover:scale-105 active:scale-95 cursor-pointer sm:right-6 sm:bottom-24"
      >
        <Mic className="h-6 w-6" />
      </button>

      {/* Slide-up Voice AI Sheet */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-forest-950/45 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.voice.title}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[82dvh] max-h-[680px] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-forest-900/10 bg-mint-50/80 px-5 py-4">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-forest-950">{t.voice.title}</h2>
                <p className="mt-0.5 text-xs text-forest-900/70">{t.voice.subtitle}</p>
              </div>
              <div className="flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeaking();
                      setMessages([]);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-forest-900/65 hover:bg-white cursor-pointer"
                    aria-label={t.voice.clearChat}
                    title={t.voice.clearChat}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    recognitionRef.current?.stop();
                    setListening(false);
                    onClose();
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-forest-900 hover:bg-white cursor-pointer"
                  aria-label="Close"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
              {messages.length === 0 && (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-mint-50 p-4 text-sm leading-relaxed text-forest-900">
                    {t.voice.welcome}
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-forest-900/60">
                      {t.voice.examplesLabel}
                    </p>
                    <div className="space-y-2">
                      {t.voice.examples.map((ex, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => void sendQuestion(ex)}
                          className="w-full rounded-2xl border border-forest-900/12 bg-white px-4 py-3 text-left text-xs font-medium text-forest-900 transition hover:bg-mint-50 cursor-pointer"
                        >
                          “{ex}”
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-forest-900 text-white rounded-br-md'
                        : 'bg-mint-50 text-forest-950 rounded-bl-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    {msg.role === 'assistant' && (
                      <div className="mt-2.5 flex items-center gap-2 border-t border-forest-900/10 pt-2">
                        {speakingId === msg.id ? (
                          <button
                            type="button"
                            onClick={stopSpeaking}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-forest-900 cursor-pointer"
                          >
                            <Square className="h-3 w-3 fill-current" />
                            <span>{t.voice.stopSpeaking}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => speakText(msg.text, msg.id)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-leaf-700 cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>{t.voice.readAloud}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 rounded-2xl bg-mint-50 px-4 py-3 text-xs font-medium text-forest-900 w-fit">
                  <Loader2 className="h-4 w-4 animate-spin text-leaf-600" />
                  <span>{t.voice.thinking}</span>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Bottom Input + Mic Button */}
            <div className="border-t border-forest-900/10 bg-white px-4 pt-3 pb-4 space-y-2.5">
              {micError && (
                <p className="text-xs text-amber-800 bg-amber-50 rounded-xl px-3 py-2">
                  {micError}
                </p>
              )}

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-xs font-bold transition cursor-pointer ${
                    listening
                      ? 'bg-red-600 text-white shadow-md'
                      : 'bg-forest-900 text-white hover:bg-forest-800'
                  }`}
                >
                  {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  <span>{listening ? t.voice.listening : t.voice.tapToSpeak}</span>
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendQuestion(inputText);
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={t.voice.placeholder}
                  className="min-h-[44px] flex-1 rounded-xl border border-forest-900/15 bg-mint-50/40 px-3.5 text-sm text-forest-950 focus:border-forest-900 focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim() || loading}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-leaf-600 text-white transition hover:bg-forest-900 disabled:opacity-45 cursor-pointer"
                  aria-label={t.voice.send}
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
