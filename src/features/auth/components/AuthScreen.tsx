import type { PropsWithChildren } from 'react'
import { ThemeMenu } from '../../../shared/components/ThemeMenu'
import { AuthBrand } from './AuthBrand'

export function AuthScreen({ children }: PropsWithChildren) {
  return (
    <main className="auth-screen relative">
      <ThemeMenu className="auth-theme-toggle" />
      <div className="auth-layout">
        <AuthBrand />
        <section className="auth-card">{children}</section>
      </div>
    </main>
  )
}
