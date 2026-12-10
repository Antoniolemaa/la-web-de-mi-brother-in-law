// =========================================================
// Persianas y mamparas Paco — interacciones de la web
// JavaScript normal (DOM y eventos), sin librerías.
// =========================================================

// Número de WhatsApp de Paco, con el 34 de España delante.
// Si cambia, cámbialo aquí y también en index.html (busca 600000000).
const TELEFONO = '34600000000';

// ¿La persona ha pedido menos animaciones en su ordenador o móvil?
const menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Dibujo del bocadillo de WhatsApp para los botones que crea JavaScript
const ICONO_WA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.4A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/></svg>';

// Crea un enlace de WhatsApp con el mensaje ya escrito
function enlaceWhatsApp(texto) {
    return `https://wa.me/${TELEFONO}?text=${encodeURIComponent(texto)}`;
}


/* ---------- 1. Cabecera y menú del móvil ---------- */
const cabecera = document.querySelector('#cabecera');
const menuBoton = document.querySelector('#menuBoton');
const menu = document.querySelector('#menu');

// Al bajar un poco, la cabecera se pone con fondo
function actualizarCabecera() {
    cabecera.classList.toggle('con-fondo', window.scrollY > 10);
}

function cerrarMenu() {
    menu.classList.remove('abierto');
    menuBoton.setAttribute('aria-expanded', 'false');
}

actualizarCabecera();
window.addEventListener('scroll', actualizarCabecera, { passive: true });

menuBoton.addEventListener('click', () => {
    const abierto = menu.classList.toggle('abierto');
    menuBoton.setAttribute('aria-expanded', String(abierto));
});

menu.querySelectorAll('a').forEach((enlace) => enlace.addEventListener('click', cerrarMenu));

document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') cerrarMenu();
});


/* ---------- 2. La persiana de la portada ---------- */
const portada = document.querySelector('#inicio');
const ventana = document.querySelector('#ventana');
const control = document.querySelector('#controlPersiana');
const porcentaje = document.querySelector('#porcentaje');
const pista = document.querySelector('#pista');

let arrastrando = false;
let laHanTocado = false;

// "abierta" va de 0 (bajada del todo) a 1 (subida del todo).
// El CSS usa ese número para la altura de la persiana y la cantidad de luz.
function ponerPersiana(abierta) {
    const valor = Math.min(1, Math.max(0, abierta));
    portada.style.setProperty('--abierta', valor.toFixed(3));
    control.value = Math.round(valor * 100);
    porcentaje.textContent = `${control.value} %`;
}

function marcarTocada() {
    laHanTocado = true;
    pista.classList.add('oculta');
}

// Con la barra (sirve con teclado, en el móvil y con lectores de pantalla)
control.addEventListener('input', () => {
    marcarTocada();
    ponerPersiana(control.value / 100);
});

// Arrastrando sobre la ventana con el ratón, o desde el tirador en el móvil
function abiertaSegunPuntero(evento) {
    const caja = ventana.getBoundingClientRect();
    return 1 - (evento.clientY - caja.top) / caja.height;
}

ventana.addEventListener('pointerdown', (evento) => {
    const enTirador = evento.target.classList.contains('tirador');
    if (evento.pointerType !== 'mouse' && !enTirador) return;

    arrastrando = true;
    marcarTocada();
    ventana.setPointerCapture(evento.pointerId);
    ventana.classList.add('arrastrando');
    ponerPersiana(abiertaSegunPuntero(evento));
});

ventana.addEventListener('pointermove', (evento) => {
    if (arrastrando) ponerPersiana(abiertaSegunPuntero(evento));
});

function soltarPersiana() {
    arrastrando = false;
    ventana.classList.remove('arrastrando');
}

ventana.addEventListener('pointerup', soltarPersiana);
ventana.addEventListener('pointercancel', soltarPersiana);

// Al cargar, la persiana sube sola un poco para que se vea que se mueve
function subirAlCargar() {
    const destino = 0.45;
    const duracion = 1600;
    let inicio = null;

    function paso(ahora) {
        if (laHanTocado) return; // si la persona ya la está moviendo, paramos
        if (inicio === null) inicio = ahora;

        const t = Math.min(1, (ahora - inicio) / duracion);
        const suave = 1 - Math.pow(1 - t, 3); // rápido al principio y frena al final
        ponerPersiana(destino * suave);

        if (t < 1) requestAnimationFrame(paso);
    }

    ponerPersiana(0);
    setTimeout(() => requestAnimationFrame(paso), 600);
}

if (menosMovimiento) {
    ponerPersiana(0.45);
} else {
    subirAlCargar();
}


/* ---------- 3. Pestañas de servicios ---------- */
const listaPestanas = document.querySelector('.pestanas');
const pestanas = [...document.querySelectorAll('.pestana')];
const paneles = [...document.querySelectorAll('.panel')];

function elegirPestana(pestana, conAnimacion = true) {
    pestanas.forEach((otra) => {
        const activa = otra === pestana;
        otra.setAttribute('aria-selected', String(activa));
        otra.tabIndex = activa ? 0 : -1;
    });

    paneles.forEach((panel) => {
        const visible = panel.id === pestana.getAttribute('aria-controls');
        panel.hidden = !visible;

        if (visible && conAnimacion) {
            panel.classList.remove('entrando');
            void panel.offsetWidth; // truco para que la animación vuelva a empezar
            panel.classList.add('entrando');
        }
    });
}

pestanas.forEach((pestana, i) => {
    pestana.addEventListener('click', () => elegirPestana(pestana));

    // Con las flechas del teclado también se cambia de pestaña
    pestana.addEventListener('keydown', (evento) => {
        let destino = null;
        if (evento.key === 'ArrowRight') destino = pestanas[(i + 1) % pestanas.length];
        if (evento.key === 'ArrowLeft') destino = pestanas[(i - 1 + pestanas.length) % pestanas.length];

        if (destino) {
            evento.preventDefault();
            elegirPestana(destino);
            destino.focus();
        }
    });
});

// Sin JavaScript se ven los tres servicios seguidos; con JavaScript, en pestañas
listaPestanas.hidden = false;
elegirPestana(pestanas[0], false);

// Brillo que sigue al ratón dentro de cada panel
paneles.forEach((panel) => {
    panel.addEventListener('pointermove', (evento) => {
        const caja = panel.getBoundingClientRect();
        panel.style.setProperty('--x', `${evento.clientX - caja.left}px`);
        panel.style.setProperty('--y', `${evento.clientY - caja.top}px`);
    });
});


/* ---------- 4. Demos de los servicios ---------- */

// Persiana con motor: el mando la sube o la baja poco a poco
const demoPersiana = document.querySelector('.demo-persiana');
const miniPersiana = demoPersiana.querySelector('.mini-persiana');

demoPersiana.querySelectorAll('.mando-boton').forEach((boton) => {
    boton.addEventListener('click', () => {
        const subir = boton.dataset.accion === 'subir';
        if (demoPersiana.classList.contains('subida') === subir) return; // ya está ahí

        demoPersiana.classList.toggle('subida', subir);
        demoPersiana.classList.add('moviendo'); // enciende la luz del mando
    });
});

miniPersiana.addEventListener('transitionend', () => demoPersiana.classList.remove('moviendo'));

// Toldo y mosquitera: un botón que los abre y los cierra
document.querySelectorAll('[data-demo-boton]').forEach((boton) => {
    const demo = boton.closest('.demo');

    boton.addEventListener('click', () => {
        const activo = demo.classList.toggle('activo');
        boton.textContent = activo ? boton.dataset.on : boton.dataset.off;
    });
});

// Contador de mosquitos: cada vuelta de un mosquito suma uno
const demoMosquitera = document.querySelector('.demo-mosquitera');
const textoDentro = document.querySelector('#mosquitosDentro');
const textoFuera = document.querySelector('#mosquitosFuera');
let mosquitosDentro = 0;
let mosquitosFuera = 0;

demoMosquitera.querySelectorAll('.bicho').forEach((bicho) => {
    bicho.addEventListener('animationiteration', (evento) => {
        // Las alas también tienen animación: solo contamos el vuelo
        if (evento.animationName !== 'volar' && evento.animationName !== 'chocar') return;

        if (demoMosquitera.classList.contains('activo')) {
            mosquitosFuera++;
            textoFuera.textContent = mosquitosFuera;
        } else {
            mosquitosDentro++;
            textoDentro.textContent = mosquitosDentro;
        }
    });
});


/* ---------- 5. ¿Se te ha roto algo? ---------- */
const AVERIAS = {
    atascada: {
        titulo: 'La persiana no sube o se ha atascado',
        causa: 'Muchas veces es una lama descolgada, una guía torcida o el recogedor de la cinta.',
        solucion: 'Revisamos guías, lamas y recogedor, y cambiamos solo la pieza que falla.'
    },
    cinta: {
        titulo: 'Se ha roto la cinta',
        causa: 'Con el uso, la cinta se desgasta y acaba rompiéndose, sobre todo si la persiana pesa.',
        solucion: 'Cambiamos la cinta y comprobamos que el recogedor tira bien. Suele quedar listo en la misma visita.'
    },
    motor: {
        titulo: 'El motor no responde',
        causa: 'Puede ser el mando o el interruptor, el ajuste del motor o el propio motor.',
        solucion: 'Probamos cada parte y reparamos o cambiamos solo lo que falla.'
    },
    lamas: {
        titulo: 'Hay lamas rotas o sueltas',
        causa: 'Un golpe, el viento o los años pueden partir o soltar alguna lama.',
        solucion: 'Cambiamos las lamas dañadas sin tener que cambiar toda la persiana.'
    },
    toldo: {
        titulo: 'El toldo no se recoge o la lona está rota',
        causa: 'Suelen fallar los brazos, la manivela o la lona, por el sol y el viento.',
        solucion: 'Ajustamos o cambiamos brazos y manivela, y hacemos lona nueva a medida.'
    },
    mosquitera: {
        titulo: 'La mosquitera está rota o no corre bien',
        causa: 'La malla se rompe con facilidad y las guías se ensucian o se doblan.',
        solucion: 'Cambiamos la malla o las guías y la dejamos como nueva.'
    }
};

const resultadoAveria = document.querySelector('#averiaResultado');

document.querySelectorAll('input[name="averia"]').forEach((opcion) => {
    opcion.addEventListener('change', () => {
        const averia = AVERIAS[opcion.value];
        const mensaje = `Hola Paco, tengo este problema: ${averia.titulo.toLowerCase()}. ¿Me podéis ayudar? Os mando una foto.`;

        resultadoAveria.innerHTML = `
            <h3>${averia.titulo}</h3>
            <p><strong>Qué suele ser:</strong> ${averia.causa}</p>
            <p><strong>Qué hacemos:</strong> ${averia.solucion}</p>
            <a class="boton boton-wa" href="${enlaceWhatsApp(mensaje)}" target="_blank" rel="noopener">${ICONO_WA} Mándanos una foto por WhatsApp</a>
        `;

        resultadoAveria.classList.remove('cambio');
        void resultadoAveria.offsetWidth;
        resultadoAveria.classList.add('cambio');
    });
});


/* ---------- 6. Las cosas aparecen al bajar por la página ---------- */
const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add('visible');
            observador.unobserve(entrada.target);
        }
    });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.aparecer').forEach((elemento) => observador.observe(elemento));


/* ---------- 7. Botón flotante de WhatsApp ---------- */
const waFlotante = document.querySelector('#waFlotante');

// Aparece cuando la portada (que ya tiene sus botones) casi no se ve
const observadorPortada = new IntersectionObserver(([entrada]) => {
    waFlotante.classList.toggle('visible', entrada.intersectionRatio < 0.3);
}, { threshold: [0, 0.3] });

observadorPortada.observe(portada);


/* ---------- 8. Recomiéndanos ---------- */
const botonCompartir = document.querySelector('#botonCompartir');
const estadoCompartir = document.querySelector('#estadoCompartir');
const textoRecomendar = 'Te paso el contacto de Paco: instala y repara persianas, toldos y mosquiteras.';

botonCompartir.addEventListener('click', async () => {
    // Si el navegador sabe compartir, abre su menú de compartir
    if (navigator.share) {
        try {
            await navigator.share({ title: 'Persianas y mamparas Paco', text: textoRecomendar, url: location.href });
            estadoCompartir.textContent = '¡Gracias por recomendarnos!';
        } catch (error) {
            // Si la persona cierra el menú de compartir, no pasa nada
        }
        return;
    }

    // Si no, abrimos WhatsApp para elegir a quién mandarlo
    const texto = `${textoRecomendar} ${location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
    estadoCompartir.textContent = '¡Gracias! Elige en WhatsApp a quién se lo mandas.';
});


/* ---------- 9. Formulario: prepara el mensaje de WhatsApp ---------- */
const formulario = document.querySelector('#formulario');
const formularioOk = document.querySelector('#formularioOk');
const botonOtroMensaje = document.querySelector('#otroMensaje');
const campoNombre = formulario.elements.nombre;

const ERRORES = {
    tipo: 'Dinos si es para instalar o para reparar.',
    producto: 'Elige persiana, toldo o mosquitera.',
    nombre: 'Escribe tu nombre (al menos 2 letras).'
};

const ARTICULOS = { persiana: 'una persiana', toldo: 'un toldo', mosquitera: 'una mosquitera' };

// Comprueba un campo, enseña su error y devuelve si está bien
function comprobarCampo(nombre) {
    const campo = formulario.querySelector(`[data-campo="${nombre}"]`);
    let valido;

    if (nombre === 'nombre') {
        valido = campoNombre.value.trim().length >= 2;
        campoNombre.setAttribute('aria-invalid', String(!valido));
    } else {
        valido = formulario.querySelector(`input[name="${nombre}"]:checked`) !== null;
    }

    campo.classList.toggle('con-error', !valido);
    campo.querySelector('.campo-error').textContent = valido ? '' : ERRORES[nombre];
    return valido;
}

// Se comprueba al salir de cada campo, no solo al enviar
campoNombre.addEventListener('blur', () => comprobarCampo('nombre'));
campoNombre.addEventListener('input', () => {
    if (campoNombre.closest('.campo').classList.contains('con-error')) comprobarCampo('nombre');
});

formulario.querySelectorAll('input[type="radio"]').forEach((opcion) => {
    opcion.addEventListener('change', () => comprobarCampo(opcion.name));
});

// Los enlaces "Pedir presupuesto de..." dejan marcado el producto
document.querySelectorAll('[data-producto]').forEach((enlace) => {
    enlace.addEventListener('click', () => {
        document.querySelector(`#prod-${enlace.dataset.producto}`).checked = true;
        comprobarCampo('producto');
    });
});

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const resultados = ['tipo', 'producto', 'nombre'].map(comprobarCampo);
    if (resultados.includes(false)) {
        // Llevamos el foco al primer campo que está mal
        formulario.querySelector('.con-error input').focus();
        return;
    }

    const datos = new FormData(formulario);
    const accion = datos.get('tipo') === 'instalar' ? 'instalar' : 'reparar';
    let texto = `Hola Paco, soy ${datos.get('nombre').trim()}. Quiero ${accion} ${ARTICULOS[datos.get('producto')]}.`;

    const medidas = datos.get('medidas').trim();
    if (medidas) texto += ` Medidas aproximadas: ${medidas}.`;

    const mas = datos.get('mensaje').trim();
    if (mas) texto += ` ${mas}`;

    window.open(enlaceWhatsApp(texto), '_blank', 'noopener');

    formulario.hidden = true;
    formularioOk.hidden = false;
    formularioOk.focus();
});

botonOtroMensaje.addEventListener('click', () => {
    formulario.reset();
    formularioOk.hidden = true;
    formulario.hidden = false;
    campoNombre.focus();
});


/* ---------- 10. Año del pie de página ---------- */
document.querySelector('#anio').textContent = new Date().getFullYear();
