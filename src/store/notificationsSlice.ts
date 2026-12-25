import { getApiErrorMessage } from '@/api/client'
import {
  fetchNotifications,
  markNotificationRead,
  toNotificationEntry,
  type NotificationEntry,
  type NotificationsParams,
} from '@/api/notifications'
import type { RootState } from '@/store'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

interface NotificationsState {
  items: NotificationEntry[]
  unreadCount: number
  total: number
  page: number
  perPage: number
  pages: number
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  /** The row being marked read, keyed on the entry's React id. */
  markingId: string | null
  markError: string | null
}

const initialState: NotificationsState = {
  items: [],
  unreadCount: 0,
  total: 0,
  page: 1,
  perPage: 20,
  pages: 0,
  status: 'idle',
  error: null,
  markingId: null,
  markError: null,
}

interface NotificationsResult {
  items: NotificationEntry[]
  unreadCount: number
  total: number
  page: number
  perPage: number
  pages: number
}

/** Loads one page of the signed-in customer's notification feed. */
export const loadNotifications = createAsyncThunk<
  NotificationsResult,
  NotificationsParams | undefined,
  { rejectValue: string }
>('notifications/load', async (params, { rejectWithValue, signal }) => {
  try {
    const response = await fetchNotifications(params, signal)
    if (response.status === 'error' || !response.data) {
      return rejectWithValue(response.message ?? 'Could not load your notifications.')
    }

    const data = response.data
    const raw = Array.isArray(data.items) ? data.items : []

    return {
      // Rows with neither a title nor a body would render as blank cards.
      items: raw
        .map((item, index) => toNotificationEntry(item, index))
        .filter((entry): entry is NotificationEntry => entry !== null),
      unreadCount: Number.isFinite(data.unread_count) ? data.unread_count : 0,
      total: Number.isFinite(data.total) ? data.total : 0,
      page: Number.isFinite(data.page) && data.page > 0 ? data.page : 1,
      perPage: Number.isFinite(data.per_page) && data.per_page > 0 ? data.per_page : 20,
      pages: Number.isFinite(data.pages) ? data.pages : 0,
    }
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error, 'Could not load your notifications.'))
  }
})

interface MarkReadArg {
  /** The entry's React id, used to find the row and show its busy state. */
  entryId: string
  /** The server's own id, which goes in the path. */
  serverId: number | string
}

/**
 * Marks one notification as read.
 *
 * The reducer flips the row and decrements the unread count optimistically,
 * because the badge should drop the moment the row is opened; `rejected` puts
 * both back. The response carries only `{ id, is_read }`, so there is no fresh
 * `unread_count` to trust — it is adjusted locally and corrected by the next
 * `loadNotifications`.
 */
export const markNotificationAsRead = createAsyncThunk<void, MarkReadArg, { rejectValue: string }>(
  'notifications/markRead',
  async ({ serverId }, { rejectWithValue, signal }) => {
    try {
      const response = await markNotificationRead(serverId, signal)
      if (response.status === 'error') {
        return rejectWithValue(response.message ?? 'Could not mark that as read.')
      }
    } catch (error) {
      return rejectWithValue(getApiErrorMessage(error, 'Could not mark that as read.'))
    }
  },
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearNotificationsError(state) {
      state.error = null
      if (state.status === 'failed') state.status = 'idle'
    },
    clearNotificationsMarkError(state) {
      state.markError = null
    },
    /** Clears the feed on sign-out so the next account starts empty. */
    resetNotifications() {
      return initialState
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadNotifications.pending, (state) => {
        state.status = 'loading'
        state.error = null
        // A reload supersedes any in-flight mark, whose row may not survive it.
        state.markingId = null
      })
      .addCase(loadNotifications.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = action.payload.items
        state.unreadCount = action.payload.unreadCount
        state.total = action.payload.total
        state.page = action.payload.page
        state.perPage = action.payload.perPage
        state.pages = action.payload.pages
      })
      .addCase(loadNotifications.rejected, (state, action) => {
        if (action.meta.aborted) return
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load your notifications.'
      })

      .addCase(markNotificationAsRead.pending, (state, action) => {
        state.markError = null
        state.markingId = action.meta.arg.entryId
        const row = state.items.find((item) => item.id === action.meta.arg.entryId)
        // Guard on `read`: a double-click must not decrement the count twice.
        if (row && !row.read) {
          row.read = true
          state.unreadCount = Math.max(0, state.unreadCount - 1)
        }
      })
      .addCase(markNotificationAsRead.fulfilled, (state, action) => {
        if (state.markingId === action.meta.arg.entryId) state.markingId = null
        state.markError = null
      })
      .addCase(markNotificationAsRead.rejected, (state, action) => {
        if (state.markingId === action.meta.arg.entryId) state.markingId = null
        if (action.meta.aborted) return
        state.markError = action.payload ?? 'Could not mark that as read.'
        // Undo the optimistic flip.
        const row = state.items.find((item) => item.id === action.meta.arg.entryId)
        if (row && row.read) {
          row.read = false
          state.unreadCount += 1
        }
      })
  },
})

export const { clearNotificationsError, clearNotificationsMarkError, resetNotifications } =
  notificationsSlice.actions

export const selectNotifications = (state: RootState) => state.notifications.items
export const selectNotificationsUnreadCount = (state: RootState) => state.notifications.unreadCount
export const selectNotificationsTotal = (state: RootState) => state.notifications.total
export const selectNotificationsPage = (state: RootState) => state.notifications.page
export const selectNotificationsPages = (state: RootState) => state.notifications.pages
export const selectNotificationsStatus = (state: RootState) => state.notifications.status
export const selectNotificationsError = (state: RootState) => state.notifications.error
export const selectNotificationsMarkingId = (state: RootState) => state.notifications.markingId
export const selectNotificationsMarkError = (state: RootState) => state.notifications.markError

export default notificationsSlice.reducer
