import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { Language, NotificationRecord } from '../../types';
import { updateOwned } from '../../lib/ecoService';

interface Props {
  lang: Language;
  items: NotificationRecord[];
  onChangeItems: (next: NotificationRecord[]) => void;
}

export function NotificationsModule({ lang, items, onChangeItems }: Props) {
  const [pushStatus, setPushStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );

  const requestPush = async () => {
    if (typeof Notification === 'undefined') return;
    const perm = await Notification.requestPermission();
    setPushStatus(perm);
  };

  const markRead = async (id: string) => {
    await updateOwned('notifications', id, { read: true }).catch(() => {});
    onChangeItems(items.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-forest-900" />
          <h2 className="text-lg font-bold text-forest-950">
            {lang === 'ta' ? 'அறிவிப்புகள் & நினைவூட்டல்கள்' : 'Smart Notifications & Reminders'}
          </h2>
        </div>
        {pushStatus !== 'granted' && pushStatus !== 'unsupported' && (
          <button
            type="button"
            onClick={requestPush}
            className="min-h-[38px] rounded-xl bg-forest-900 px-3.5 text-xs font-semibold text-white cursor-pointer"
          >
            Enable Browser Alerts
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="soft-card rounded-3xl p-6 text-center text-sm text-forest-900/70">
          No notifications right now. Weather risk alerts appear automatically on your Home dashboard.
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <div key={n.id} className={`soft-card-sm rounded-2xl p-4 flex items-start justify-between gap-3 ${n.read ? 'opacity-70' : ''}`}>
              <div>
                <p className="text-[11px] font-semibold uppercase text-leaf-700">{n.category}</p>
                <h3 className="text-sm font-bold text-forest-950">{n.title}</h3>
                <p className="text-xs text-forest-900/80">{n.body}</p>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => void markRead(n.id)}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-mint-50 px-2.5 text-xs font-semibold text-forest-900 cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
