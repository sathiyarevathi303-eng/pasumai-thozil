import { useCallback, useEffect, useState } from 'react';
import { Loader2, Send, ShieldCheck, X } from 'lucide-react';
import { Language, SeedOrderMessageRecord, SeedOrderRecord } from '../../../types';
import { listSeedOrderMessages, sendSeedOrderMessage } from '../../../lib/seedService';

interface Props {
  lang: Language;
  order: SeedOrderRecord;
  currentUserId: string;
  currentUserName: string;
  onClose: () => void;
}

export function SeedOrderThreadModal({ lang, order, currentUserId, currentUserName, onClose }: Props) {
  const isTa = lang === 'ta';
  const [messages, setMessages] = useState<SeedOrderMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await listSeedOrderMessages(order.id);
      setMessages(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load order messages.');
    } finally {
      setLoading(false);
    }
  }, [order.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError('');
    try {
      await sendSeedOrderMessage(order.id, currentUserId, currentUserName, text);
      setText('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-3 sm:p-5 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-forest-900/10 px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-forest-950">{order.listingName}</h3>
            <p className="text-[11px] text-forest-900/65">
              {isTa ? 'தனிப்பட்ட ஆர்டர் உரையாடல்' : 'Private Buyer–Seller Chat'} · Order #{order.id.slice(-6)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-50 text-forest-950 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="bg-mint-50/70 px-4 py-2 text-[11px] text-forest-900/75 flex items-center gap-1.5 border-b border-forest-900/5">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-leaf-700" />
          <span>
            {isTa
              ? 'இந்த உரையாடல் வாங்குபவர் & விற்பனையாளருக்கு மட்டுமே தெரியும்.'
              : 'Visible strictly to the buyer and seller on this order.'}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {loading ? (
            <div className="py-8 text-center text-xs text-forest-900/60">
              <Loader2 className="mx-auto h-5 w-5 animate-spin mb-1" />
              Loading…
            </div>
          ) : messages.length === 0 ? (
            <p className="py-8 text-center text-xs text-forest-900/60">
              {isTa ? 'இன்னும் செய்திகள் இல்லை. கீழே உரையாடலைத் தொடங்குங்கள்.' : 'No messages yet. Coordinate pickup, delivery, or seed quality details below.'}
            </p>
          ) : (
            messages.map((m) => {
              const mine = m.senderId === currentUserId;
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                      mine
                        ? 'bg-forest-900 text-white rounded-br-sm'
                        : 'bg-mint-50 text-forest-950 border border-forest-900/10 rounded-bl-sm'
                    }`}
                  >
                    <p className={`text-[10px] font-semibold mb-0.5 ${mine ? 'text-mint-100' : 'text-forest-900/60'}`}>
                      {m.senderName}
                    </p>
                    <p>{m.text}</p>
                  </div>
                </div>
              );
            })
          )}
          {error && <p className="text-xs text-red-700">{error}</p>}
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-forest-900/10 p-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={isTa ? 'செய்தி தட்டச்சு செய்க…' : 'Write a message…'}
            maxLength={600}
            className="min-h-[40px] flex-1 rounded-xl border border-forest-900/15 px-3 text-xs"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-forest-900 px-4 text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
          >
            {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            <span>{isTa ? 'அனுப்பு' : 'Send'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
