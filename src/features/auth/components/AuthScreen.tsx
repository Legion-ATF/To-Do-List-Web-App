import type { PropsWithChildren } from 'react'
import { ThemeToggle } from '../../../shared/components/ThemeToggle'
import { AuthBrand } from './AuthBrand'

export function AuthScreen({ children }: PropsWithChildren) {
  return (
    <main className="auth-screen relative">
      <ThemeToggle className="auth-theme-toggle" />
      <div className="auth-layout">
        <AuthBrand />
        <section className="auth-card">{children}</section>
      </div>
    </main>
  )
}
