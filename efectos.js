// Profundidad y movimiento compartidos por todas las páginas.
(() => {
    const raiz = document.documentElement
    const conMovimiento = matchMedia('(prefers-reduced-motion: no-preference)')
    const punteroFino = matchMedia('(hover: hover) and (pointer: fine)')

    // El encabezado se separa del contenido apenas empieza el desplazamiento.
    const encabezado = document.querySelector('.site-header')
    if (encabezado) {
        const marcar = () => encabezado.classList.toggle('con-desplazamiento', window.scrollY > 8)
        window.addEventListener('scroll', marcar, { passive: true })
        marcar()
    }

    // La pila de capas se abre cuando entra en pantalla, aun sin animaciones.
    const capas = document.querySelector('.capas')
    if (capas) {
        if ('IntersectionObserver' in window) {
            const observador = new IntersectionObserver(entradas => {
                if (entradas.some(entrada => entrada.isIntersecting)) {
                    capas.classList.add('abierta')
                    observador.disconnect()
                }
            }, { threshold: .3 })
            observador.observe(capas)
        } else {
            capas.classList.add('abierta')
        }

        const botonRecorrido = capas.querySelector('.capas-recorrido')
        if (botonRecorrido) {
            const textoRecorrido = botonRecorrido.querySelector('.capas-recorrido__texto')
            botonRecorrido.addEventListener('click', () => {
                const pausado = capas.classList.toggle('pausada')
                textoRecorrido.textContent = pausado ? 'Reanudar recorrido' : 'Pausar recorrido'
                botonRecorrido.title = pausado ? 'Reanudar el recorrido animado' : 'Pausar el recorrido animado'
            })
        }
    }

    if (!conMovimiento.matches) return

    const alianzas = document.querySelectorAll('.partners li')

    // Los bloques aparecen al desplazarse; sin JavaScript quedan visibles.
    if ('IntersectionObserver' in window) {
        const bloques = document.querySelectorAll('.section-top, .feature, .capas-copy, .capas-escena, .partners li, .producto, .servicios .item, .miembro, .pedido-card')
        const observador = new IntersectionObserver(entradas => {
            entradas.forEach(entrada => {
                if (!entrada.isIntersecting) return
                entrada.target.classList.add('visible')
                observador.unobserve(entrada.target)
            })
        }, { rootMargin: '0px 0px -6% 0px' })

        let anterior = null
        let orden = 0
        bloques.forEach(bloque => {
            orden = bloque.parentElement === anterior ? orden + 1 : 0
            anterior = bloque.parentElement
            bloque.style.setProperty('--retraso', `${Math.min(orden, 6) * 70}ms`)
            bloque.classList.add('revelable')
            observador.observe(bloque)
        })
    }

    // Cada alianza responde al toque con un pequeño pulso, también en pantallas táctiles.
    alianzas.forEach(alianza => {
        alianza.addEventListener('pointerdown', () => {
            alianza.classList.remove('pulsando')
            void alianza.offsetWidth
            alianza.classList.add('pulsando')
        })
        alianza.addEventListener('animationend', evento => {
            if (evento.animationName === 'partner-toque') alianza.classList.remove('pulsando')
        })
    })

    if (!punteroFino.matches) return

    // Inclina un elemento hacia el puntero y mueve su reflejo.
    const inclinados = new Set()
    function soltar(objetivo) {
        inclinados.delete(objetivo)
        objetivo.classList.remove('inclinado')
        objetivo.style.setProperty('--rx', '0deg')
        objetivo.style.setProperty('--ry', '0deg')
    }
    // Al desplazar con la rueda, el puntero puede salir sin generar eventos.
    window.addEventListener('scroll', () => inclinados.forEach(soltar), { passive: true })

    function seguirPuntero(zona, objetivo, grados) {
        let cuadro = 0
        zona.addEventListener('pointermove', evento => {
            const caja = objetivo.getBoundingClientRect()
            const x = Math.min(Math.max((evento.clientX - caja.left) / caja.width, 0), 1)
            const y = Math.min(Math.max((evento.clientY - caja.top) / caja.height, 0), 1)
            cancelAnimationFrame(cuadro)
            cuadro = requestAnimationFrame(() => {
                inclinados.forEach(otro => { if (otro !== objetivo) soltar(otro) })
                inclinados.add(objetivo)
                objetivo.classList.add('inclinado')
                objetivo.style.setProperty('--rx', `${((.5 - y) * grados).toFixed(2)}deg`)
                objetivo.style.setProperty('--ry', `${((x - .5) * grados).toFixed(2)}deg`)
                objetivo.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
                objetivo.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
            })
        })
        zona.addEventListener('pointerleave', () => {
            cancelAnimationFrame(cuadro)
            soltar(objetivo)
        })
    }

    document.querySelectorAll('.feature, .producto, .servicios .item, .miembro').forEach(tarjeta => {
        tarjeta.classList.add('inclinable')
        seguirPuntero(tarjeta, tarjeta, 9)
    })

    // Pulso al hacer clic en tarjetas de servicios, igual que partner-toque.
    document.querySelectorAll('.servicios .item').forEach(item => {
        item.addEventListener('pointerdown', () => {
            item.classList.remove('pulsando')
            void item.offsetWidth
            item.classList.add('pulsando')
        })
        item.addEventListener('animationend', evento => {
            if (evento.animationName === 'servicio-toque') item.classList.remove('pulsando')
        })
    })

    // Pulso al hacer clic en tarjetas de equipo, igual que partner-toque.
    document.querySelectorAll('.miembro').forEach(item => {
        item.addEventListener('pointerdown', () => {
            item.classList.remove('pulsando')
            void item.offsetWidth
            item.classList.add('pulsando')
        })
        item.addEventListener('animationend', evento => {
            if (evento.animationName === 'miembro-toque') item.classList.remove('pulsando')
        })
    })

    // Permite que scripts que insertan tarjetas dinámicamente activen el efecto de inclinación.
    window.iniciarInclinacion = function (elementos) {
        elementos.forEach(tarjeta => {
            tarjeta.classList.add('inclinable')
            seguirPuntero(tarjeta, tarjeta, 9)
        })
    }

    // Los logos de partners se inclinan en 3D y su luz sigue al cursor.
    alianzas.forEach(alianza => seguirPuntero(alianza, alianza, 10))

    // En la portada, todo el héroe orienta la placa y desplaza la luz del fondo.
    const heroe = document.querySelector('.hero')
    const figura = heroe?.querySelector('.hero-figure')
    if (heroe && figura) {
        seguirPuntero(heroe, figura, 12)
        heroe.addEventListener('pointermove', evento => {
            const caja = heroe.getBoundingClientRect()
            heroe.style.setProperty('--luz-x', `${evento.clientX - caja.left}px`)
            heroe.style.setProperty('--luz-y', `${evento.clientY - caja.top}px`)
            heroe.classList.add('iluminado')
        })
        heroe.addEventListener('pointerleave', () => heroe.classList.remove('iluminado'))
    }

    // La escena de capas gira levemente con el puntero.
    const escena = document.querySelector('.capas-escena')
    if (escena) seguirPuntero(escena, escena, 14)
})()
