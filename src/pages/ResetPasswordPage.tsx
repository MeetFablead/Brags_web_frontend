import { AuthShell, AuthSubmit } from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { cn } from '@/lib/cn'
import { PASSWORD_RULES, passwordIsValid } from '@/lib/password'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCheck, FaCircleCheck, FaUnlockKeyhole, FaXmark } from 'react-icons/fa6'

/** Screen 16b — Reset Password: confirm a new password from the emailed link. */
export function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [done, setDone] = useState(false)

  const mismatch = confirm.length > 0 && confirm !== password
  const ready = passwordIsValid(password) && password === confirm

  return (
    <AuthShell
      title="Set New Password"
      crumbs={[
        { label: 'Sign In', to: '/signin' },
        { label: 'Forgot password', to: '/forgot-password' },
        { label: 'New password' },
      ]}
      heading={done ? 'Password updated' : 'Set a new password'}
      intro={
        done
          ? 'You can now sign in with your new password.'
          : 'Your password applies across both Brags and Shnoup.'
      }
      align={done ? 'center' : 'left'}
    >
      {done ? (
        <div className="text-center">
          <span className="bg-tile mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full text-[#2fa84f]">
            <FaCircleCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-[13px] text-slate-600">
            We signed you out everywhere else as a precaution.
          </p>
          <Link
            to="/signin"
            className="bg-navy-800 hover:bg-navy-900 mt-5 flex h-12 w-full items-center justify-center rounded-xl text-[14px] font-bold text-white transition"
          >
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            setDone(true)
          }}
          className="space-y-4"
        >
          <FormField
            label="New password"
            icon={FaUnlockKeyhole}
            type="password"
            placeholder="Minimum 8 characters"
            value={password}
            onChange={setPassword}
            required
            minLength={8}
            autoComplete="new-password"
          />

          {password.length > 0 && (
            <ul className="space-y-1">
              {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(password)
                return (
                  <li key={rule.label} className="flex items-center gap-2">
                    {passed ? (
                      <FaCheck className="h-3 w-3 shrink-0 text-[#2fa84f]" aria-hidden="true" />
                    ) : (
                      <FaXmark className="h-3 w-3 shrink-0 text-slate-300" aria-hidden="true" />
                    )}
                    <span
                      className={cn('text-[12px]', passed ? 'text-slate-600' : 'text-slate-400')}
                    >
                      {rule.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}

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
            <AuthSubmit disabled={!ready}>Save new password</AuthSubmit>
          </div>
        </form>
      )}
    </AuthShell>
  )
}
