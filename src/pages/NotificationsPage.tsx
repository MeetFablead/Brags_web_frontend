import { PageHeader } from '@/components/layout/PageHeader'
import { useState } from 'react'

/** Notification types listed in brief §05. */
const PREFERENCES = [
  {
    id: 'basket',
    title: 'Basket expiry reminders',
    body: 'Tell me before items move from my Basket to my Wishlist.',
    defaultOn: true,
  },
  {
    id: 'offers',
    title: 'Relevant offers',
    body: 'Shnoupons from businesses and categories I follow.',
    defaultOn: true,
  },
  {
    id: 'promotional',
    title: 'Promotional notifications',
    body: 'Seasonal campaigns and featured business highlights.',
    defaultOn: false,
  },
  {
    id: 'account',
    title: 'Account notifications',
    body: 'Sign-in activity and changes to my account.',
    defaultOn: true,
  },
  {
    id: 'announcements',
    title: 'Platform announcements',
    body: 'Occasional updates about new Brags features.',
    defaultOn: false,
  },
]

const CHANNELS = ['Email', 'Push notifications']

export function NotificationsPage() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(PREFERENCES.map((p) => [p.id, p.defaultOn])),
  )
  const [channels, setChannels] = useState<Record<string, boolean>>({
    Email: true,
    'Push notifications': false,
  })

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Notifications"
        subtitle="Choose what Brags contacts you about"
        crumbs={[{ label: 'Account', to: '/account' }, { label: 'Notifications' }]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {PREFERENCES.map(({ id, title, body }) => (
            <div
              key={id}
              className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
            >
              <div className="min-w-0">
                <h2 className="text-[14px] font-bold text-slate-900">{title}</h2>
                <p className="mt-0.5 text-[12px] text-slate-500">{body}</p>
              </div>
              <Toggle
                label={title}
                on={enabled[id]}
                onChange={() => setEnabled((prev) => ({ ...prev, [id]: !prev[id] }))}
              />
            </div>
          ))}
        </div>

        <aside className="bg-tile h-fit rounded-xl p-5">
          <h2 className="text-navy-800 text-[14px] font-extrabold">How we reach you</h2>
          <p className="mt-1 text-[12px] text-slate-600">
            The same preferences apply across the Brags website and apps, so you won&rsquo;t get
            duplicates.
          </p>

          <div className="mt-4 space-y-2">
            {CHANNELS.map((channel) => (
              <div key={channel} className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-slate-800">{channel}</span>
                <Toggle
                  label={channel}
                  on={channels[channel]}
                  onChange={() => setChannels((prev) => ({ ...prev, [channel]: !prev[channel] }))}
                />
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        on ? 'bg-accent-500' : 'bg-slate-300'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          on ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  )
}
