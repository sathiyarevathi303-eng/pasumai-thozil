import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageSquare, Send, X, XCircle } from 'lucide-react';
import {
  Language,
  WasteOrderMessageRecord,
  WasteOrderRecord,
  WasteOrderStatus,
} from '../../../types';
import {
  getWasteOrderStatusLabel,
  listWasteOrderMessages,
  sendWasteOrderMessage,
  updateWasteOrderStatusAtomic,
} from '../../../lib/wasteService';
import { WASTE_UNIT_LABELS } from '../../../lib/wasteData';

interface WasteOrderThreadModalProps {
  lang: Language;
  order: WasteOrderRecord;
  currentUserId: string;
  currentUserName: string;
  onClose: () => void;
  onOrderUpdated: () => void;
}

export function WasteOrderThreadModal({
  lang,
  order,
  currentUserId,
  currentUserName,
  onClose,
  onOrderUpdated,
}: WasteOrderThreadModalProps) {
  const isSeller = order.sellerId === currentUserId;
  const isBuyer = order.buyerId === currentUserId;

  const [messages, setMessages] = useState<WasteOrderMessageRecord[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [sellerNote, setSellerNote] = useState(order.sellerNote || '');
  const [error, setError] = useState<string | null>(null);

  const loadMsgs = async () => {
    setLoadingMsgs(true);
    try {
      const list = await listWasteOrderMessages(order.id);
      setMessages(list);
    } catch {
      setMessages([]);
    } finally {
      setLoadingMsgs(false);
    }
  };

  useEffect(() => {
    loadMsgs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.id]);

  const handleStatus = async (nextStatus: WasteOrderStatus) => {
    setUpdating(true);
    setError(null);
    try {
      await updateWasteOrderStatusAtomic({
        order,
        nextStatus,
        sellerNote: isSeller ? sellerNote : undefined,
      });
      onOrderUpdated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update order status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setError(null);
    try {
      await sendWasteOrderMessage({
        orderId: order.id,
        senderId: currentUserId,
        senderName: currentUserName,
        text: text.trim(),
      });
      setText('');
      await loadMsgs();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-950/60 p-3 sm:p-5">
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-forest-900/10 p-5">
          <div>
            <p className="text-[11px] font-medium text-forest-900/65">
              {getWasteOrderStatusLabel(order.status, lang)} ·{' '}
              {order.listingMode === 'share'
                ? lang === 'ta' ? 'இலவசப் பகிர்வு' : 'Free share'
                : lang === 'ta' ? 'விற்பனை கோரிக்கை' : 'Purchase request'}
            </p>
            <h2 className="mt-0.5 text-base font-bold text-forest-950">{order.listingTitle}</h2>
            <p className="mt-0.5 text-xs text-forest-900/75 tabular-nums">
              {order.quantity} {WASTE_UNIT_LABELS[order.unit][lang]} · ₹
              {order.totalEstimateINR.toLocaleString('en-IN')} ({order.fulfillmentMode})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-mint-50 text-forest-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-2xl bg-mint-50/75 p-3.5 text-xs space-y-1 text-forest-900/85">
            <p>
              <strong>{lang === 'ta' ? 'விற்பனையாளர்:' : 'Seller:'}</strong> {order.sellerName}{' '}
              {order.sellerLocation ? `· ${order.sellerLocation}` : ''}
            </p>
            <p>
              <strong>{lang === 'ta' ? 'வாங்குபவர்:' : 'Buyer:'}</strong> {order.buyerName}{' '}
              {order.buyerLocation ? `· ${order.buyerLocation}` : ''}
            </p>
            {order.buyerNote && (
              <p>
                <strong>{lang === 'ta' ? 'வாங்குபவர் குறிப்பு:' : 'Buyer note:'}</strong> {order.buyerNote}
              </p>
            )}
            {order.sellerNote && (
              <p>
                <strong>{lang === 'ta' ? 'விற்பனையாளர் குறிப்பு:' : 'Seller note:'}</strong> {order.sellerNote}
              </p>
            )}
          </div>

          {/* Action Controls */}
          {isSeller && (order.status === 'pending' || order.status === 'accepted') && (
            <div className="rounded-2xl border border-forest-900/12 p-3.5 space-y-2.5">
              <input
                type="text"
                value={sellerNote}
                onChange={(e) => setSellerNote(e.target.value)}
                placeholder={lang === 'ta' ? 'நேரம் / சேகரிப்பு குறிப்பு (விருப்பம்)...' : 'Pickup timing or note (optional)...'}
                className="w-full min-h-[38px] rounded-xl border border-forest-900/15 px-3 text-xs outline-none"
              />
              <div className="flex flex-wrap gap-2">
                {order.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatus('accepted')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-forest-900 px-3.5 text-xs font-semibold text-white hover:bg-forest-800 disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{lang === 'ta' ? 'ஏற்றுக்கொள்' : 'Accept Request'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatus('rejected')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-red-50 px-3.5 text-xs font-semibold text-red-800 border border-red-200 hover:bg-red-100 disabled:opacity-60 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{lang === 'ta' ? 'நிராகரி' : 'Reject'}</span>
                    </button>
                  </>
                )}
                {order.status === 'accepted' && (
                  <>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatus('completed')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-leaf-600 px-3.5 text-xs font-semibold text-white hover:bg-leaf-700 disabled:opacity-60 cursor-pointer"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{lang === 'ta' ? 'முடிந்தது எனக் குறி' : 'Mark Completed'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatus('cancelled')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-red-50 px-3.5 text-xs font-semibold text-red-800 border border-red-200 hover:bg-red-100 disabled:opacity-60 cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>{lang === 'ta' ? 'ரத்து செய் (இருப்பு மீளும்)' : 'Cancel & Restore Stock'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {isBuyer && order.status === 'pending' && (
            <button
              type="button"
              disabled={updating}
              onClick={() => handleStatus('cancelled')}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-red-50 px-3.5 text-xs font-semibold text-red-800 border border-red-200 hover:bg-red-100 cursor-pointer"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>{lang === 'ta' ? 'கோரிக்கையை ரத்து செய்' : 'Cancel Request'}</span>
            </button>
          )}

          {/* Private Messages */}
          <div className="space-y-2.5 border-t border-forest-900/8 pt-3">
            <h3 className="text-xs font-bold text-forest-950 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-leaf-600" />
              <span>{lang === 'ta' ? 'தனிப்பட்ட உரையாடல்' : 'Private Messages'}</span>
            </h3>
            {loadingMsgs ? (
              <div className="py-4 text-center">
                <Loader2 className="h-4 w-4 animate-spin mx-auto text-forest-900/50" />
              </div>
            ) : messages.length === 0 ? (
              <p className="text-xs text-forest-900/55 py-2">
                {lang === 'ta' ? 'இன்னும் செய்திகள் இல்லை.' : 'No messages yet. Coordinate pickup or delivery here.'}
              </p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {messages.map((m) => {
                  const mine = m.senderId === currentUserId;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl px-3.5 py-2 text-xs max-w-[85%] ${
                        mine ? 'ml-auto bg-forest-900 text-white' : 'bg-mint-50 text-forest-950'
                      }`}
                    >
                      <p className={`text-[10px] mb-0.5 ${mine ? 'text-mint-100/80' : 'text-forest-900/55'}`}>
                        {m.senderName}
                      </p>
                      <p className="leading-relaxed">{m.text}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-900">{error}</p>
          )}
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-forest-900/10 p-3.5">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={lang === 'ta' ? 'செய்தியை எழுதவும்...' : 'Write a message...'}
            className="flex-1 min-h-[40px] rounded-xl border border-forest-900/15 px-3 text-xs outline-none focus:border-leaf-600"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-900 text-white hover:bg-forest-800 disabled:opacity-50 cursor-pointer"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}
