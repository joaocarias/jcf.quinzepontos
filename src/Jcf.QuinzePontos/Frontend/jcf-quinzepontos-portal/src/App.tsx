import { Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAdmin, RequireAuth } from './lib/auth'
import { AppLayout } from './layouts/AppLayout'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import UsersPage from './pages/UsersPage'
import ConcursosPage from './pages/ConcursosPage'
import CollectStatsPage from './pages/CollectStatsPage'
import BacktestPage from './pages/BacktestPage'
import MartingalePage from './pages/MartingalePage'
import EstatisticasPage from './pages/EstatisticasPage'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route path="/" element={<HomePage />} />
          <Route path="/concurso/resultados" element={<ConcursosPage key="resultados" titulo="Resultados" />} />
          <Route path="/simulador/backtest" element={<BacktestPage />} />
          <Route path="/simulador/martingale" element={<MartingalePage />} />
          <Route path="/simulador/estatisticas" element={<EstatisticasPage />} />
          <Route
            path="/configuracoes/usuarios"
            element={
              <RequireAdmin>
                <UsersPage />
              </RequireAdmin>
            }
          />
          <Route
            path="/sistemas/coleta-resultado"
            element={
              <RequireAdmin>
                <ConcursosPage key="coleta" titulo="Coleta de Resultado" />
              </RequireAdmin>
            }
          />
          <Route
            path="/sistemas/coleta-estatisticas"
            element={
              <RequireAdmin>
                <CollectStatsPage />
              </RequireAdmin>
            }
          />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
