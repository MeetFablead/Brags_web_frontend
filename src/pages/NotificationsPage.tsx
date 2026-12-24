import { PageHeader } from '@/components/layout/PageHeader'
import type { NotificationEntry } from '@/api/notifications'
import {
  CHANNEL_KEYS,
  PREFERENCE_KEYS,
  type PreferenceKey,
} from '@/api/notificationPreferences'
import {
  clearPreferencesError,
  clearPreferencesSaveError,
  clearPreferencesSavedMessage,
  loadNotificationPreferences,
  selectNotificationPreferences,
  selectPreferencesError,
  selectPreferencesSaveError,
  selectPreferencesSavedMessage,
  selectPreferencesSavingKey,
  selectPreferencesStatus,
  toggleNotificationPreference,
} from '@/store/notificationPreferencesSlice'
import { useAppDispatch, useAppSelector } from '@/store'
import { selectIsAuthenticated } from '@/store/authSlice'
import {
  clearNotificationsError,
  clearNotificationsMarkError,
  loadNotifications,
  markNotificationAsRead,
  selectNotifications,
  selectNotificationsError,
  selectNotificationsMarkError,
  selectNotificationsMarkingId,
  selectNotificationsPage,
  selectNotificationsPages,
  selectNotificationsStatus,
  selectNotificationsTotal,
  selectNotificationsUnreadCount,
} from '@/store/notificationsSlice'
import { BellRing, Check, Inbox, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

/** Copy for each preference key the API returns (types listed in brief §05). */
const PREFERENCE_COPY: Record<PreferenceKey, { title: string; body: string }> = {
  basket_expiry: {
    title: 'Basket expiry reminders',
    body: 'Tell me before items move from my Basket to my Wishlist.',
  },
  offers: {
    title: 'Relevant offers',
    body: 'Shnoupons from businesses and categories I follow.',
  },
  promotional: {
    title: 'Promotional notifications',
    body: 'Seasonal campaigns and featured business highlights.',
  },
  account: {
    title: 'Account notifications',
    body: 'Sign-in activity and changes to my account.',
  },
  announcements: {
    title: 'Platform announcements',
    body: 'Occasional updates about new Brags features.',
  },
  email_enabled: { title: 'Email', body: '' },
  push_enabled: { title: 'Push notifications', body: '' },
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

export function NotificationsPage() {
  const dispatch = useAppDispatch()
  const signedIn = useAppSelector(selectIsAuthenticated)
  const notifications = useAppSelector(selectNotifications)
  const unreadCount = useAppSelector(selectNotificationsUnreadCount)
  const total = useAppSelector(selectNotificationsTotal)
  const page = useAppSelector(selectNotificationsPage)
  const pages = useAppSelector(selectNotificationsPages)
  const status = useAppSelector(selectNotificationsStatus)
  const error = useAppSelector(selectNotificationsError)
  const markError = useAppSelector(selectNotificationsMarkError)
  const markingId = useAppSelector(selectNotificationsMarkingId)

  const [requestedPage, setRequestedPage] = useState(1)

  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadNotifications({ page: requestedPage, per_page: 20 }))
    return () => promise.abort()
  }, [dispatch, signedIn, requestedPage])

  const preferences = useAppSelector(selectNotificationPreferences)
  const preferencesStatus = useAppSelector(selectPreferencesStatus)
  const preferencesError = useAppSelector(selectPreferencesError)
  const saveError = useAppSelector(selectPreferencesSaveError)
  const savingKey = useAppSelector(selectPreferencesSavingKey)
  const savedMessage = useAppSelector(selectPreferencesSavedMessage)

  useEffect(() => {
    if (!signedIn) return
    const promise = dispatch(loadNotificationPreferences())
    return () => promise.abort()
  }, [dispatch, signedIn])

  // The confirmation is transient — it reports the last save, not a state the
  // page should keep showing once the user has moved on.
  useEffect(() => {
    if (savedMessage === null) return
    const timer = window.setTimeout(() => dispatch(clearPreferencesSavedMessage()), 3000)
    return () => window.clearTimeout(timer)
  }, [dispatch, savedMessage])

  /**
   * Rows without a server id came from a payload that omitted one; the path
   * would 404, so they stay unread rather than failing on every click.
   */
  const markRead = (entry: NotificationEntry) => {
    if (entry.read || entry.serverId === null) return
    void dispatch(markNotificationAsRead({ entryId: entry.id, serverId: entry.serverId }))
  }

  const togglePreference = (key: PreferenceKey) => {
    void dispatch(toggleNotificationPreference({ key, value: !preferences[key] }))
  }

  const isLoading = status === 'loading'
  // Settings are only editable once the server's own values have arrived;
  // until then the switches would be showing defaults, not the account.
  const preferencesLoading = signedIn && preferencesStatus === 'loading'
  const preferencesLocked = !signedIn || preferencesLoading

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6">
      <PageHeader
        title="Notifications"
        subtitle={
          signedIn && unreadCount > 0
            ? `${unreadCount} unread`
            : 'Choose what Brags contacts you about'
        }
        crumbs={[{ label: 'Account', to: '/account' }, { label: 'Notifications' }]}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section aria-labelledby="notification-feed" className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2
                id="notification-feed"
                className="text-navy-800 flex items-center gap-2 text-[15px] font-extrabold"
              >
                <BellRing className="h-4 w-4" aria-hidden="true" />
                Your notifications
                {unreadCount > 0 && (
                  <span className="bg-accent-500 rounded-full px-2 py-0.5 text-[11px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </h2>
              {total > 0 && (
                <p className="text-[12px] text-slate-500">
                  {total} {total === 1 ? 'notification' : 'notifications'}
                </p>
              )}
            </div>

            {error !== null && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
              >
                <span className="flex-1">{error}</span>
                <button
                  type="button"
                  onClick={() =>
                    void dispatch(loadNotifications({ page: requestedPage, per_page: 20 }))
                  }
                  className="font-semibold underline underline-offset-2"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(clearNotificationsError())}
                  className="font-semibold underline underline-offset-2"
                >
                  Dismiss
                </button>
              </div>
            )}

            {markError !== null && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
              >
                <span className="flex-1">{markError}</span>
                <button
                  type="button"
                  onClick={() => dispatch(clearNotificationsMarkError())}
                  className="font-semibold underline underline-offset-2"
                >
                  Dismiss
                </button>
              </div>
            )}

            {!signedIn ? (
              <EmptyPanel
                title="Sign in to see your notifications"
                body="Basket reminders, offers and account alerts all land here."
                action={
                  <Link
                    to="/signin"
                    className="bg-navy-700 hover:bg-navy-800 rounded-full px-4 py-1.5 text-[12px] font-semibold text-white transition"
                  >
                    Sign in
                  </Link>
                }
              />
            ) : isLoading ? (
              <ul className="space-y-2" aria-hidden="true">
                {[0, 1, 2].map((key) => (
                  <li
                    key={key}
                    className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-slate-200" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-2/5 animate-pulse rounded bg-slate-200" />
                      <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
                    </div>
                  </li>
                ))}
              </ul>
            ) : notifications.length > 0 ? (
              <>
                <ul className="space-y-2">
                  {notifications.map((entry) => (
                    <NotificationRow
                      key={entry.id}
                      entry={entry}
                      busy={markingId === entry.id}
                      onMarkRead={() => markRead(entry)}
                    />
                  ))}
                </ul>

                {pages > 1 && (
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setRequestedPage((current) => Math.max(1, current - 1))}
                      className="bg-tile hover:bg-tile-hover text-navy-800 rounded-full px-4 py-1.5 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <span className="text-[12px] text-slate-500">
                      Page {page} of {pages}
                    </span>
                    <button
                      type="button"
                      disabled={page >= pages}
                      onClick={() => setRequestedPage((current) => current + 1)}
                      className="bg-tile hover:bg-tile-hover text-navy-800 rounded-full px-4 py-1.5 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            ) : error === null ? (
              <EmptyPanel
                title="No notifications yet"
                body="When something happens on your account, it will show up here."
              />
            ) : null}
          </section>

          <section aria-labelledby="notification-preferences" className="space-y-3">
            <h2
              id="notification-preferences"
              className="text-navy-800 text-[15px] font-extrabold"
            >
              What you hear about
            </h2>

            {preferencesError !== null && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
              >
                <span className="flex-1">{preferencesError}</span>
                <button
                  type="button"
                  onClick={() => void dispatch(loadNotificationPreferences())}
                  className="font-semibold underline underline-offset-2"
                >
                  Try again
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(clearPreferencesError())}
                  className="font-semibold underline underline-offset-2"
                >
                  Dismiss
                </button>
              </div>
            )}

            {saveError !== null && (
              <div
                role="alert"
                className="flex flex-wrap items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
              >
                <span className="flex-1">{saveError}</span>
                <button
                  type="button"
                  onClick={() => dispatch(clearPreferencesSaveError())}
                  className="font-semibold underline underline-offset-2"
                >
                  Dismiss
                </button>
              </div>
            )}

            {savedMessage !== null && saveError === null && (
              <p
                role="status"
                className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[13px] text-emerald-700"
              >
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {savedMessage}
              </p>
            )}

            {!signedIn && (
              <p className="text-[12px] text-slate-500">
                <Link to="/signin" className="text-accent-600 font-semibold hover:underline">
                  Sign in
                </Link>{' '}
                to change what Brags contacts you about.
              </p>
            )}

            {PREFERENCE_KEYS.map((key) => (
              <div
                key={key}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="min-w-0">
                  <h3 className="text-[14px] font-bold text-slate-900">
                    {PREFERENCE_COPY[key].title}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-slate-500">{PREFERENCE_COPY[key].body}</p>
                </div>
                <Toggle
                  label={PREFERENCE_COPY[key].title}
                  on={preferences[key]}
                  busy={savingKey === key}
                  disabled={preferencesLocked}
                  onChange={() => togglePreference(key)}
                />
              </div>
            ))}
          </section>
        </div>

        <aside className="bg-tile h-fit rounded-xl p-5">
          <h2 className="text-navy-800 text-[14px] font-extrabold">How we reach you</h2>
          <p className="mt-1 text-[12px] text-slate-600">
            The same preferences apply across the Brags website and apps, so you won&rsquo;t get
            duplicates.
          </p>

          <div className="mt-4 space-y-2">
            {CHANNEL_KEYS.map((key) => (
              <div key={key} className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-slate-800">
                  {PREFERENCE_COPY[key].title}
                </span>
                <Toggle
                  label={PREFERENCE_COPY[key].title}
                  on={preferences[key]}
                  busy={savingKey === key}
                  disabled={preferencesLocked}
                  onChange={() => togglePreference(key)}
                />
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}

function NotificationRow({
  entry,
  busy,
  onMarkRead,
}: {
  entry: NotificationEntry
  busy: boolean
  onMarkRead: () => void
}) {
  const when = entry.timestamp === null ? null : dateFormat.format(entry.timestamp)
  // A row the server gave no id to cannot be marked read — the path would 404.
  const canMarkRead = !entry.read && entry.serverId !== null

  const content = (
    <>
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
          entry.read ? 'bg-slate-100 text-slate-400' : 'bg-accent-500/10 text-accent-600'
        }`}
      >
        <BellRing className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline gap-2">
          <span className="text-[14px] font-bold text-slate-900">{entry.title}</span>
          {!entry.read && (
            <span className="bg-accent-500 h-1.5 w-1.5 rounded-full" aria-label="Unread" />
          )}
          {when && <span className="ml-auto text-[11px] text-slate-400">{when}</span>}
        </span>
        {entry.body && <span className="mt-0.5 block text-[12px] text-slate-600">{entry.body}</span>}
      </span>
    </>
  )

  // Absolute URLs leave the SPA, so they get a plain anchor rather than a Link.
  const isInternal = entry.link !== null && entry.link.startsWith('/')

  return (
    <li
      className={`rounded-xl border bg-white ${
        entry.read ? 'border-slate-200' : 'border-accent-400'
      }`}
    >
      {entry.link === null ? (
        <div className="flex gap-3 p-4">{content}</div>
      ) : isInternal ? (
        <Link
          to={entry.link}
          // Opening a notification is reading it, so the badge drops here too.
          onClick={onMarkRead}
          className="hover:bg-tile flex gap-3 rounded-xl p-4 transition"
        >
          {content}
        </Link>
      ) : (
        <a
          href={entry.link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onMarkRead}
          className="hover:bg-tile flex gap-3 rounded-xl p-4 transition"
        >
          {content}
        </a>
      )}

      {canMarkRead && (
        <div className="flex justify-end border-t border-slate-100 px-4 py-2">
          <button
            type="button"
            onClick={onMarkRead}
            disabled={busy}
            aria-busy={busy || undefined}
            className="text-accent-600 flex items-center gap-1.5 text-[12px] font-semibold transition hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Marking...
              </>
            ) : (
              <>
                <Check className="h-3 w-3" aria-hidden="true" />
                Mark as read
              </>
            )}
          </button>
        </div>
      )}
    </li>
  )
}

function EmptyPanel({
  title,
  body,
  action,
}: {
  title: string
  body: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-400">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </span>
      <p className="text-[14px] font-bold text-slate-900">{title}</p>
      <p className="max-w-xs text-[12px] text-slate-500">{body}</p>
      {action}
    </div>
  )
}

function Toggle({
  label,
  on,
  onChange,
  busy = false,
  disabled = false,
}: {
  label: string
  on: boolean
  onChange: () => void
  busy?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:cursor-not-allowed ${
        disabled ? 'opacity-50' : ''
      } ${on ? 'bg-accent-500' : 'bg-slate-300'}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          on ? 'left-[22px]' : 'left-0.5'
        }`}
      />
    </button>
  )
}
