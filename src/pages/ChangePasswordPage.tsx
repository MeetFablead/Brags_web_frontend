import { AuthShell, AuthSubmit } from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { useAppDispatch, useAppSelector } from '@/store'
import {
  changeAccountPassword,
  resetAccountState,
  selectAccountError,
  selectAccountMessage,
  selectAccountStatus,
} from '@/store/accountSlice'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCheck, FaCircleCheck, FaLock, FaUnlockKeyhole } from 'react-icons/fa6'

/** Screen 18 — Change Password, reached from Account settings. */
export function ChangePasswordPage() {
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')

  const dispatch = useAppDispatch()
  const status = useAppSelector(selectAccountStatus)
  const apiError = useAppSelector(selectAccountError)
  const successMessage = useAppSelector(selectAccountMessage)
  const isLoading = status === 'loading'
  const saved = status === 'succeeded'

  useEffect(() => {
    dispatch(resetAccountState())
  }, [dispatch])

  // Strength is the server's call — it knows the real policy, and a rule
  // copied here only goes stale. The form checks what the server cannot: that
  // both boxes are filled in and the two new passwords agree.
  const mismatch = confirm.length > 0 && confirm !== password
  const ready = current.length > 0 && password.length > 0 && password === confirm

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready || isLoading) return

    const result = await dispatch(
      changeAccountPassword({ current_password: current, new_password: password }),
    )

    if (changeAccountPassword.fulfilled.match(result)) {
      setCurrent('')
      setPassword('')
      setConfirm('')
    }
  }

  return (
    <AuthShell
      title="Change Password"
      crumbs={[
        { label: 'Account', to: '/account' },
        { label: 'Account settings', to: '/settings' },
        { label: 'Change password' },
      ]}
      heading="Update your password"
      intro="Your password applies across both Brags and Shnoup."
      align="left"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700"
          >
            {apiError}
          </p>
        )}

        <FormField
          label="Current password"
          icon={FaLock}
          type="password"
          placeholder="Enter current password"
          value={current}
          onChange={setCurrent}
          required
          autoComplete="current-password"
        />

        <FormField
          label="New password"
          icon={FaUnlockKeyhole}
          type="password"
          placeholder="Enter new password"
          value={password}
          onChange={setPassword}
          required
          autoComplete="new-password"
        />

        <FormField
          label="Confirm new password"
          icon={FaCircleCheck}
          type="password"
          placeholder="Re-enter new password"
          value={confirm}
          onChange={setConfirm}
          required
          autoComplete="new-password"
          invalid={mismatch}
          hint={mismatch ? 'Passwords do not match.' : undefined}
        />

        <div className="pt-1">
          <AuthSubmit disabled={!ready || isLoading}>
            {isLoading ? 'Updating Password...' : 'Update Password'}
          </AuthSubmit>
        </div>

        {saved && (
          <p className="flex items-center justify-center gap-1.5 text-[12px] font-semibold text-[#2fa84f]">
            <FaCheck className="h-3 w-3" aria-hidden="true" />
            {successMessage ?? 'Password changed successfully.'}
          </p>
        )}
      </form>

      <p className="mt-4 text-center text-[12px] text-slate-500">
        <Link to="/forgot-password" className="text-accent-600 font-semibold hover:underline">
          Forgotten your current password?
        </Link>
      </p>
    </AuthShell>
  )
}
