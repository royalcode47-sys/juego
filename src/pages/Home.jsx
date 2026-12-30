/**
 * Pantalla de inicio: hero con acceso a jugar y a la configuración.
 *
 * From Uiverse.io by augustin_4687 - https://uiverse.io/augustin_4687/dangerous-monkey-48
 * MIT License, Copyright (c) augustin_4687 (Augustin Hiebel)
 *
 * La pantalla muestra la foto de la congregación a pantalla completa
 * (plantilla `src/complemento/hero.png`), el título «PAREJAS», el botón
 * «Jugar» y el acceso a configuración.
 */
import heroImg from '../assets/hero.jpg'
import Symbol from '../components/Symbol.jsx'

export default function Home({ onPlay, onSettings }) {
  return (
    <div className="screen home-screen">
      <section className="hero" aria-labelledby="hero-title">
        <img
          className="hero__bg"
          src={heroImg}
          alt="Congregación de la iglesia reunida"
          draggable="false"
        />
        <span className="hero__shade" aria-hidden="true" />
        <span className="hero__shine" aria-hidden="true" />

        <button
          type="button"
          className="home-settings"
          onClick={onSettings}
          aria-label="Abrir configuración"
        >
          <Symbol name="settings" size={18} />
          <span>Configuración</span>
        </button>

        <div className="hero__content">
          <h1 id="hero-title" className="hero-title">
            PAREJAS
          </h1>

          {/* Botón «Jugar» — Uiverse.io by augustin_4687 (MIT) */}
          <button type="button" className="hero-btn" onClick={onPlay}>
            <span className="hero-btn__ring">
              <span className="hero-btn__face">
                <span className="hero-btn__label">Jugar</span>
              </span>
            </span>
          </button>
        </div>
      </section>
    </div>
  )
}
