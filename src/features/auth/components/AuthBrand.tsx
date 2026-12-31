import { Check } from 'lucide-react'

export function BrandMark() {
  return (
    <span aria-hidden="true" className="app-brand-mark">
      <Check size={18} strokeWidth={3} />
    </span>
  )
}

export function AuthBrand() {
  return (
    <header className="auth-brand">
      <BrandMark />
      <span className="app-brand-name">TO-DO LIST</span>
    </header>
  )
}
