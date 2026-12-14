// Se ejecuta en el encabezado para aplicar el tema antes de mostrar la página.
(() => {
    const clave = 'it-technology.tema'
    const sistema = window.matchMedia('(prefers-color-scheme: dark)')
    const raiz = document.documentElement
    let boton

    function leerPreferencia(siFalla = null) {
        try {
            const valor = localStorage.getItem(clave)
            return valor === 'dark' || valor === 'light' ? valor : null
        } catch {
            return siFalla
        }
    }

    let preferencia = leerPreferencia()

    function aplicarTema() {
        const tema = preferencia ?? (sistema.matches ? 'dark' : 'light')
        raiz.dataset.tema = tema
        if (boton) {
            boton.setAttribute('aria-pressed', String(tema === 'dark'))
            boton.title = tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'
        }
    }

    aplicarTema()
    sistema.addEventListener('change', aplicarTema)
    window.addEventListener('storage', evento => {
        if (evento.key === clave || evento.key === null) {
            preferencia = leerPreferencia()
            aplicarTema()
        }
    })
    window.addEventListener('pageshow', evento => {
        if (evento.persisted) {
            preferencia = leerPreferencia(preferencia)
            aplicarTema()
        }
    })

    document.addEventListener('DOMContentLoaded', () => {
        boton = document.createElement('button')
        boton.type = 'button'
        boton.className = 'theme-toggle'
        boton.setAttribute('aria-label', 'Modo oscuro')
        boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14.2A8.6 8.6 0 0 1 9.8 4a8.5 8.5 0 1 0 10.2 10.2Z"/></svg>'
        aplicarTema()
        boton.addEventListener('click', () => {
            preferencia = raiz.dataset.tema === 'dark' ? 'light' : 'dark'

            const movimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            if (document.startViewTransition && !movimientoReducido) {
                const limites = boton.getBoundingClientRect()
                raiz.style.setProperty('--theme-origin-x', `${limites.left + limites.width / 2}px`)
                raiz.style.setProperty('--theme-origin-y', `${limites.top + limites.height / 2}px`)

                const transicion = document.startViewTransition(aplicarTema)
                const limpiarOrigen = () => {
                    raiz.style.removeProperty('--theme-origin-x')
                    raiz.style.removeProperty('--theme-origin-y')
                }
                transicion.finished.then(limpiarOrigen, limpiarOrigen)
            } else {
                aplicarTema()
            }

            try {
                localStorage.setItem(clave, preferencia)
            } catch {
                // La elección sigue activa en esta página si el navegador bloquea el almacenamiento.
            }
        })
        document.querySelector('.menu-toggle').before(boton)
    })
})()
