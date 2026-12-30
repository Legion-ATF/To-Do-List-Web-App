import { AppRouter } from './app/AppRouter'
import { AuthProvider } from './features/auth/hooks/AuthProvider'

function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  )
}

export default App
