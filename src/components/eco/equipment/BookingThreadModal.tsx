import { useEffect, useState } from 'react';
import { Loader2, MessageSquare, Send, X } from 'lucide-react';
import { BookingMessageRecord, EquipmentBookingRecord, Language } from '../../../types';
import { getBookingStatusLabel, listBookingMessages, sendBookingMessage } from '../../../lib/equipmentService';

interface BookingThreadModalProps {
  lang: Language;
  booking: EquipmentBookingRecord;
  currentUserId: string;
  currentUserName: string;
  onClose: () => void;
}

export function BookingThreadModal({
  lang,
  booking,
  currentUserId,
  currentUserName,
  onClose,
}: BookingThreadModalProps) {
  const [messages, setMessages] = useState<BookingMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMsgs = async () => {
    setLoading(true);
    try {
      setMessages(await listBookingMessages(booking.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load messages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMsgs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setSending(true);
    setError(null);
    try {
      await sendBookingMessage(booking.id, currentUserId, currentUserName, text);
      setDraft('');
      await loadMsgs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[960] flex items-end sm:items-center justify-center bg-forest-950/60 p-0 sm:p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-2 border-b border-forest-900/10 pb-3">
          <div>
            <div className="flex items-center gap-1.5 text-forest-900">
              <MessageSquare className="h-4 w-4" />
              <h3 className="text-sm font-bold text-forest-950">{booking.listingName}</h3>
            </div>
            <p className="text-[11px] text-forest-900/70 tabular-nums">
              {booking.startDate} → {booking.endDate} · {getBookingStatusLabel(booking.status, lang)}
            </p>
          </div>
          <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint-50 cursor-pointer" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="py-2 text-[10px] text-forest-900/60">
          Private in-app chat between {booking.ownerName} (owner) and {booking.renterName} (renter). Share pickup instructions or phone number only when ready.
        </p>

        <div className="flex-1 overflow-y-auto space-y-2 py-2 min-h-[180px]">
          {loading ? (
            <div className="py-10 text-center">
              <Loader2 className="mx-auto h-5 w-5 animate-spin text-leaf-600" />
            </div>
          ) : messages.length === 0 ? (
            <p className="py-10 text-center text-xs text-forest-900/60">No messages yet. Say hello to coordinate pickup!</p>
          ) : (
            messages.map((m) => {
              const mine = m.senderId === currentUserId;
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-xs ${
                      mine ? 'bg-forest-900 text-white' : 'bg-mint-50 text-forest-950'
                    }`}
                  >
                    <p className={`text-[10px] font-semibold mb-0.5 ${mine ? 'text-mint-100' : 'text-leaf-700'}`}>
                      {m.senderName}
                    </p>
                    <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {error && <p className="text-xs text-red-700 pb-1">{error}</p>}

        <form onSubmit={(e) => void handleSend(e)} className="flex items-center gap-2 border-t border-forest-900/10 pt-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={600}
            placeholder={lang === 'ta' ? 'செய்தி தட்டச்சு செய்…' : 'Type a message…'}
            className="min-h-[40px] flex-1 rounded-xl border border-forest-900/20 px-3 text-xs"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-white disabled:opacity-50 cursor-pointer"
            aria-label="Send message"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
