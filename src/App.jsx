import { useCallback, useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import Game from './pages/Game.jsx'
import Settings from './pages/Settings.jsx'
import { useSettings } from './hooks/useSettings.js'
import { sounds } from './utils/sound.js'

/**
 * Raíz de la aplicación.
 * La navegación entre pantallas es por estado (sin dependencias extra):
 * 'home' | 'game' | 'settings'.
 */
export default function App() {
  const [screen, setScreen] = useState('home')
  const { settings, updateSettings, resetSettings } = useSettings()

  // Sonido de clic para botones de interfaz (las cartas tienen su propio
  // sonido de giro y se excluyen aquí para no duplicar).
  useEffect(() => {
    const handleClick = (event) => {
      const card = event.target.closest?.('.card')
      if (card) return
      const interactive = event.target.closest?.(
        'button, a[href], input[type="range"], [role="switch"]',
      )
      if (interactive) sounds.click()
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  // Al cambiar de pantalla se vuelve arriba: en móvil, si la portada estaba
  // desplazada, el tablero debe empezar desde la primera fila.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const goHome = useCallback(() => {
    setScreen('home')
  }, [])

  const goGame = useCallback(() => {
    setScreen('game')
  }, [])

  const goSettings = useCallback(() => {
    setScreen('settings')
  }, [])

  return (
    <div className="app" data-screen={screen}>
      {screen === 'home' && <Home onPlay={goGame} onSettings={goSettings} />}

      {screen === 'game' && (
        <Game cardCount={settings.cardCount} onExit={goHome} />
      )}

      {screen === 'settings' && (
        <Settings
          settings={settings}
          onChange={updateSettings}
          onReset={resetSettings}
          onBack={goHome}
        />
      )}
    </div>
  )
}
