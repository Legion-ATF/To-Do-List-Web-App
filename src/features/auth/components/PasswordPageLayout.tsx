import type { PropsWithChildren } from 'react'
import { RouteLink } from '../../../app/navigation'
import { Notice } from '../../../shared/components/Notice'
import { AuthScreen } from './AuthScreen'

interface PasswordPageLayoutProps extends PropsWithChildren {
  title: string
  error: string | null
  notice: string | null
}

export function PasswordPageLayout({
  title,
  error,
  notice,
  children,
}: PasswordPageLayoutProps) {
  return (
    <AuthScreen>
      <h1>{title}</h1>
      {error && (
        <Notice role="alert" tone="danger">
          {error}
        </Notice>
      )}
      {notice && (
        <Notice role="status" tone="success">
          {notice}
        </Notice>
      )}
      {children}
      <div className="auth-links">
        <p>
          <RouteLink className="text-link" to="/login">
            Back to sign in
          </RouteLink>
        </p>
      </div>
    </AuthScreen>
  )
}
