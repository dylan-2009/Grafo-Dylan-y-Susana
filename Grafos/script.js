/* ========================================
   LABERINTO DE GRAFOS - Script Principal
   ======================================== */

// =========================
// BASE DE DATOS SQL (usando localStorage como respaldo)
// =========================
class BaseDatos {
    constructor() {
        this.storageKey = 'laberinto_grafos_db';
        this.db = this.cargar();
    }

    cargar() {
        const data = localStorage.getItem(this.storageKey);
        if (data) {
            try {
                return JSON.parse(data);
            } catch (e) {
                return { jugadores: [] };
            }
        }
        return { jugadores: [] };
    }

    guardar() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.db));
    }

    // Buscar jugador por nombre
    buscarJugador(nombre) {
        return this.db.jugadores.find(j => j.nombre.toLowerCase() === nombre.toLowerCase());
    }

    // Crear jugador nuevo
    crearJugador(nombre) {
        const nuevoJugador = {
            id: Date.now(),
            nombre: nombre,
            mejorPasos: null,
            partidasJugadas: 0,
            partidasGanadas: 0,
            fechaCreacion: new Date().toISOString()
        };
        this.db.jugadores.push(nuevoJugador);
        this.guardar();
        return nuevoJugador;
    }

    // Actualizar récord
    actualizarRecord(jugadorId, pasos) {
        const jugador = this.db.jugadores.find(j => j.id === jugadorId);
        if (jugador) {
            jugador.partidasJugadas++;
            jugador.partidasGanadas++;
            if (jugador.mejorPasos === null || pasos < jugador.mejorPasos) {
                jugador.mejorPasos = pasos;
                return true; // Nuevo récord
            }
            this.guardar();
            return false;
        }
        return false;
    }

    // Incrementar partidas jugadas
    incrementarPartida(jugadorId, gano) {
        const jugador = this.db.jugadores.find(j => j.id === jugadorId);
        if (jugador) {
            jugador.partidasJugadas++;
            if (gano) jugador.partidasGanadas++;
            this.guardar();
        }
    }

    // Obtener top 5 mejores jugadores
    obtenerTopMejores(limite = 5) {
        return this.db.jugadores
            .filter(j => j.mejorPasos !== null)
            .sort((a, b) => a.mejorPasos - b.mejorPasos)
            .slice(0, limite);
    }

    // Obtener estadísticas
    obtenerEstadisticas() {
        return {
            totalJugadores: this.db.jugadores.length,
            totalPartidas: this.db.jugadores.reduce((sum, j) => sum + j.partidasJugadas, 0)
        };
    }

    // Limpiar base de datos (útil para testing)
    limpiar() {
        this.db = { jugadores: [] };
        this.guardar();
    }
}

const baseDatos = new BaseDatos();

// =========================
// CONFIGURACIÓN DEL JUEGO
// =========================
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const TAMANIO = 11;
const CELDA = canvas.width / TAMANIO;

// Ajustar canvas según pantalla para que no haya scroll
function ajustarCanvas() {
    const maxWidth = Math.min(window.innerWidth - 30, 450);
    const maxHeight = window.innerHeight - 280; // Deja espacio para HUD, botones, D-pad
    
    const size = Math.min(maxWidth, maxHeight, 450);
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
}

window.addEventListener('resize', ajustarCanvas);
ajustarCanvas();

let jugadorActual = null;
let laberinto = [];
let paredes = [];
let inicio = { x: 0, y: 0 };
let fin = { x: TAMANIO - 1, y: TAMANIO - 1 };
let personaje = { x: 0, y: 0 };
let caminoOptimo = [];
let pasos = 0;
let tiempoInicio = 0;
let cronometro = null;
let juegoGanado = false;
let mostrandoOptimo = false;

// =========================
// PANTALLAS
// =========================
function mostrarPantallaInicio() {
    document.getElementById('pantallaInicio').style.display = 'flex';
    document.getElementById('pantallaJuego').style.display = 'none';
    cargarTablaMejores();
}

function mostrarPantallaJuego() {
    document.getElementById('pantallaInicio').style.display = 'none';
    document.getElementById('pantallaJuego').style.display = 'block';
    document.getElementById('nombreMostrado').textContent = jugadorActual.nombre;
}

function cambiarJugador() {
    if (confirm('¿Seguro que quieres cambiar de jugador? Perderás el progreso actual.')) {
        mostrarPantallaInicio();
    }
}

// =========================
// ELIMINAR DATOS
// =========================
function confirmarEliminar() {
    const stats = baseDatos.obtenerEstadisticas();
    
    if (stats.totalJugadores === 0) {
        alert('📭 No hay datos guardados para eliminar.');
        return;
    }
    
    const mensaje = `⚠️ ¿Estás seguro de eliminar TODOS los datos?\n\n` +
                    `📊 Jugadores registrados: ${stats.totalJugadores}\n` +
                    `🎮 Partidas totales: ${stats.totalPartidas}\n\n` +
                    `Esta acción NO se puede deshacer.`;
    
    if (confirm(mensaje)) {
        if (confirm('⚠️ ÚLTIMA CONFIRMACIÓN: ¿Realmente quieres borrar todos los récords?')) {
            baseDatos.limpiar();
            cargarTablaMejores();
            
            // Mostrar mensaje de éxito
            mostrarToast('✅ Todos los datos han sido eliminados');
        }
    }
}

function mostrarToast(mensaje) {
    const toast = document.createElement('div');
    toast.textContent = mensaje;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%) translateY(-100px);
        background: linear-gradient(135deg, #00e676, #00c853);
        color: white;
        padding: 14px 28px;
        border-radius: 12px;
        font-weight: bold;
        box-shadow: 0 8px 25px rgba(0,0,0,0.3);
        z-index: 1000;
        transition: transform 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
    `;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(0)';
    }, 50);
    
    setTimeout(() => {
        toast.style.transform = 'translateX(-50%) translateY(-100px)';
        toast.style.opacity = '0';
    }, 3000);
    
    setTimeout(() => {
        toast.remove();
    }, 3500);
}

// =========================
// PANTALLA DE RESULTADOS
// =========================
function mostrarResultado() {
    // Calcular óptimo si no se calculó antes
    if (caminoOptimo.length === 0) {
        caminoOptimo = bfs(inicio.x, inicio.y, fin.x, fin.y);
    }
    
    const optimoPasos = caminoOptimo.length > 0 ? caminoOptimo.length - 1 : 0;
    const tiempoSegundos = Math.floor((Date.now() - tiempoInicio) / 1000);
    const mins = Math.floor(tiempoSegundos / 60).toString().padStart(2, '0');
    const secs = (tiempoSegundos % 60).toString().padStart(2, '0');
    const tiempoStr = `${mins}:${secs}`;

    // Verificar si es nuevo récord comparando con el récord ANTES de actualizar
    const recordAnterior = jugadorActual.mejorPasos;
    const esNuevoRecord = recordAnterior === null || pasos < recordAnterior;
    
    // Actualizar BD
    baseDatos.actualizarRecord(jugadorActual.id, pasos);

    // Llenar datos en pantalla
    document.getElementById('resultadoPasos').textContent = pasos;
    document.getElementById('resultadoOptimo').textContent = optimoPasos;
    document.getElementById('resultadoTiempo').textContent = tiempoStr;
    document.getElementById('resultadoRecord').textContent = jugadorActual.mejorPasos;
    document.getElementById('nombreMismo').textContent = jugadorActual.nombre;

    // Personalizar mensaje según logro
    const logroDiv = document.getElementById('resultadoLogro');
    const textoLogro = document.getElementById('textoLogro');
    const emoji = document.getElementById('resultadoEmoji');
    const titulo = document.getElementById('resultadoTitulo');
    const subtitulo = document.getElementById('resultadoSubtitulo');

    const diferencia = pasos - optimoPasos;

    if (esNuevoRecord && recordAnterior !== null) {
        // Nuevo récord (ya tenía uno antes)
        emoji.textContent = '🏆';
        titulo.textContent = '¡NUEVO RÉCORD!';
        subtitulo.textContent = `Superaste tu marca anterior de ${recordAnterior} pasos`;
        textoLogro.textContent = `🎉 ¡Increíble! Mejoras tu récord por ${recordAnterior - pasos} pasos`;
        logroDiv.classList.add('record');
    } else if (esNuevoRecord && recordAnterior === null) {
        // Primer récord
        emoji.textContent = '🥇';
        titulo.textContent = '¡PRIMERA VICTORIA!';
        subtitulo.textContent = 'Acabas de establecer tu primer récord';
        textoLogro.textContent = '⭐ Este es tu primer récord, ¡bien hecho!';
        logroDiv.classList.add('record');
    } else if (diferencia === 0) {
        // Perfecto
        emoji.textContent = '🎯';
        titulo.textContent = '¡PERFECTO!';
        subtitulo.textContent = 'Encontraste el camino óptimo';
        textoLogro.textContent = '✨ ¡Lograste el menor número de pasos posible!';
        logroDiv.classList.remove('record');
    } else if (diferencia <= 3) {
        // Casi perfecto
        emoji.textContent = '🔥';
        titulo.textContent = '¡EXCELENTE!';
        subtitulo.textContent = `Casi perfecto (+${diferencia} pasos del óptimo)`;
        textoLogro.textContent = '👏 ¡Muy cerca del óptimo! Sigue intentando';
        logroDiv.classList.remove('record');
    } else {
        // Victoria normal
        emoji.textContent = '🎉';
        titulo.textContent = '¡VICTORIA!';
        subtitulo.textContent = 'Lo lograste';
        textoLogro.textContent = `💪 Distancia del óptimo: +${diferencia} pasos. ¡Puedes mejorar!`;
        logroDiv.classList.remove('record');
    }

    // Mostrar overlay
    document.getElementById('resultadoOverlay').classList.add('mostrar');
    generandoParticulas();
}

function ocultarResultado() {
    document.getElementById('resultadoOverlay').classList.remove('mostrar');
}

function jugarMismo() {
    // Jugar otra vez con el mismo jugador
    ocultarResultado();
    setTimeout(() => {
        generarLaberinto();
    }, 300);
}

function jugarNuevo() {
    // Cambiar de jugador
    ocultarResultado();
    setTimeout(() => {
        document.getElementById('nombreJugador').value = '';
        mostrarPantallaInicio();
    }, 300);
}

function volverInicio() {
    ocultarResultado();
    setTimeout(() => {
        document.getElementById('nombreJugador').value = '';
        mostrarPantallaInicio();
        cargarTablaMejores();
    }, 300);
}

function cargarTablaMejores() {
    const container = document.getElementById('tablaMejores');
    const top = baseDatos.obtenerTopMejores(5);
    
    if (top.length === 0) {
        container.innerHTML = '<div class="sin-records">¡Sé el primero en jugar!</div>';
        return;
    }

    let html = '<table>';
    html += '<tr><th>🏆</th><th>Jugador</th><th>Pasos</th></tr>';
    
    const medals = ['🥇', '🥈', '🥉', '⭐', '⭐'];
    top.forEach((j, i) => {
        html += `<tr>
            <td>${medals[i]}</td>
            <td>${escapeHtml(j.nombre)}</td>
            <td><strong>${j.mejorPasos}</strong></td>
        </tr>`;
    });
    
    html += '</table>';
    container.innerHTML = html;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function comenzarJuego() {
    const input = document.getElementById('nombreJugador');
    const nombre = input.value.trim();
    
    if (nombre.length < 2) {
        alert('⚠️ Por favor, ingresa un nombre (mínimo 2 caracteres)');
        return;
    }
    
    if (nombre.length > 20) {
        alert('⚠️ El nombre es demasiado largo (máximo 20 caracteres)');
        return;
    }
    
    // Buscar o crear jugador
    let jugador = baseDatos.buscarJugador(nombre);
    if (!jugador) {
        jugador = baseDatos.crearJugador(nombre);
    }
    
    jugadorActual = jugador;
    mostrarPantallaJuego();
    
    // Ajustar canvas y empezar inmediatamente
    ajustarCanvas();
    generarLaberinto();
}

// =========================
// GENERACIÓN DEL LABERINTO
// =========================
function generarLaberinto() {
    laberinto = Array.from({ length: TAMANIO }, () => 
        Array.from({ length: TAMANIO }, () => ({
            visitado: false,
            paredes: { arriba: true, abajo: true, izquierda: true, derecha: true }
        }))
    );

    const stack = [];
    const inicioX = Math.floor(Math.random() * TAMANIO);
    const inicioY = Math.floor(Math.random() * TAMANIO);

    inicio = { x: inicioX, y: inicioY };
    fin = { x: Math.floor(Math.random() * TAMANIO), y: Math.floor(Math.random() * TAMANIO) };

    if (inicio.x === fin.x && inicio.y === fin.y) {
        fin.x = (fin.x + 1) % TAMANIO;
    }

    stack.push({ x: inicioX, y: inicioY });
    laberinto[inicioX][inicioY].visitado = true;

    while (stack.length > 0) {
        const actual = stack[stack.length - 1];
        const vecinos = obtenerVecinosNoVisitados(actual.x, actual.y);

        if (vecinos.length === 0) {
            stack.pop();
        } else {
            const siguiente = vecinos[Math.floor(Math.random() * vecinos.length)];
            abrirPared(actual, siguiente);
            laberinto[siguiente.x][siguiente.y].visitado = true;
            stack.push({ x: siguiente.x, y: siguiente.y });
        }
    }

    personaje = { x: inicio.x, y: inicio.y };
    pasos = 0;
    juegoGanado = false;
    caminoOptimo = [];
    mostrandoOptimo = false;
    
    ocultarResultado();
    actualizarHUD();
    iniciarCronometro();
    dibujar();
}

function obtenerVecinosNoVisitados(x, y) {
    const vecinos = [];
    const direcciones = [
        { dx: 0, dy: -1, pared: 'arriba', opuesto: 'abajo' },
        { dx: 1, dy: 0, pared: 'derecha', opuesto: 'izquierda' },
        { dx: 0, dy: 1, pared: 'abajo', opuesto: 'arriba' },
        { dx: -1, dy: 0, pared: 'izquierda', opuesto: 'derecha' }
    ];

    for (const dir of direcciones) {
        const nx = x + dir.dx;
        const ny = y + dir.dy;
        if (nx >= 0 && nx < TAMANIO && ny >= 0 && ny < TAMANIO && !laberinto[nx][ny].visitado) {
            vecinos.push({ x: nx, y: ny, pared: dir.pared, opuesto: dir.opuesto });
        }
    }

    return vecinos;
}

function abrirPared(actual, siguiente) {
    laberinto[actual.x][actual.y].paredes[siguiente.pared] = false;
    laberinto[siguiente.x][siguiente.y].paredes[siguiente.opuesto] = false;
}

// =========================
// ALGORITMO BFS
// =========================
function bfs(inicioX, inicioY, finX, finY) {
    const visitados = new Set();
    const cola = [[{ x: inicioX, y: inicioY }]];
    visitados.add(`${inicioX},${inicioY}`);

    while (cola.length > 0) {
        const camino = cola.shift();
        const actual = camino[camino.length - 1];

        if (actual.x === finX && actual.y === finY) {
            return camino;
        }

        const movimientos = obtenerMovimientosPosibles(actual.x, actual.y);
        for (const mov of movimientos) {
            const clave = `${mov.x},${mov.y}`;
            if (!visitados.has(clave)) {
                visitados.add(clave);
                cola.push([...camino, mov]);
            }
        }
    }

    return null;
}

function obtenerMovimientosPosibles(x, y) {
    const movimientos = [];
    const celda = laberinto[x][y];

    if (!celda.paredes.arriba && y > 0) movimientos.push({ x, y: y - 1 });
    if (!celda.paredes.abajo && y < TAMANIO - 1) movimientos.push({ x, y: y + 1 });
    if (!celda.paredes.izquierda && x > 0) movimientos.push({ x: x - 1, y });
    if (!celda.paredes.derecha && x < TAMANIO - 1) movimientos.push({ x: x + 1, y });

    return movimientos;
}

// =========================
// RENDERIZADO
// =========================
function dibujar() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#fff9e6';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (mostrandoOptimo && caminoOptimo.length > 0) {
        for (let i = 0; i < caminoOptimo.length; i++) {
            const celda = caminoOptimo[i];
            const cx = celda.x * CELDA + CELDA / 2;
            const cy = celda.y * CELDA + CELDA / 2;
            
            const gradiente = ctx.createRadialGradient(cx, cy, 5, cx, cy, CELDA / 2);
            gradiente.addColorStop(0, 'rgba(255, 234, 0, 0.9)');
            gradiente.addColorStop(1, 'rgba(255, 234, 0, 0.3)');
            
            ctx.fillStyle = gradiente;
            ctx.fillRect(celda.x * CELDA, celda.y * CELDA, CELDA, CELDA);
        }
    }

    ctx.strokeStyle = '#2d1b4e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let x = 0; x < TAMANIO; x++) {
        for (let y = 0; y < TAMANIO; y++) {
            const celda = laberinto[x][y];
            const px = x * CELDA;
            const py = y * CELDA;

            ctx.beginPath();

            if (celda.paredes.arriba) {
                ctx.moveTo(px, py);
                ctx.lineTo(px + CELDA, py);
            }
            if (celda.paredes.abajo) {
                ctx.moveTo(px, py + CELDA);
                ctx.lineTo(px + CELDA, py + CELDA);
            }
            if (celda.paredes.izquierda) {
                ctx.moveTo(px, py);
                ctx.lineTo(px, py + CELDA);
            }
            if (celda.paredes.derecha) {
                ctx.moveTo(px + CELDA, py);
                ctx.lineTo(px + CELDA, py + CELDA);
            }

            ctx.stroke();
        }
    }

    dibujarCeldaEspecial(inicio.x, inicio.y, '#00e676', '#00c853', '🟢');
    dibujarCeldaEspecial(fin.x, fin.y, '#ff1744', '#d50000', '🎯');
    dibujarPersonaje();

    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
}

function dibujarCeldaEspecial(x, y, color, colorOscuro, emoji) {
    const px = x * CELDA;
    const py = y * CELDA;
    const cx = px + CELDA / 2;
    const cy = py + CELDA / 2;

    const gradiente = ctx.createRadialGradient(cx, cy, 5, cx, cy, CELDA / 2);
    gradiente.addColorStop(0, color);
    gradiente.addColorStop(1, colorOscuro);

    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.arc(cx, cy, CELDA / 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = color;
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(cx, cy, CELDA / 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.font = `${CELDA * 0.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, cx, cy);
}

function dibujarPersonaje() {
    const px = personaje.x * CELDA;
    const py = personaje.y * CELDA;
    const cx = px + CELDA / 2;
    const cy = py + CELDA / 2;

    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 2, CELDA / 3.5, 0, Math.PI * 2);
    ctx.fill();

    const gradiente = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, CELDA / 3);
    gradiente.addColorStop(0, '#fff59d');
    gradiente.addColorStop(1, '#ffd700');

    ctx.fillStyle = gradiente;
    ctx.beginPath();
    ctx.arc(cx, cy, CELDA / 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 4, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 4, cy - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 4, 0, Math.PI);
    ctx.stroke();
}

// =========================
// MOVIMIENTO
// =========================
function intentarMover(dx, dy) {
    if (juegoGanado) return;

    const nuevaX = personaje.x + dx;
    const nuevaY = personaje.y + dy;

    if (nuevaX < 0 || nuevaX >= TAMANIO || nuevaY < 0 || nuevaY >= TAMANIO) return;

    const celdaActual = laberinto[personaje.x][personaje.y];

    let puedeMover = false;
    if (dx === 1 && !celdaActual.paredes.derecha) puedeMover = true;
    if (dx === -1 && !celdaActual.paredes.izquierda) puedeMover = true;
    if (dy === 1 && !celdaActual.paredes.abajo) puedeMover = true;
    if (dy === -1 && !celdaActual.paredes.arriba) puedeMover = true;

    if (puedeMover) {
        personaje.x = nuevaX;
        personaje.y = nuevaY;
        pasos++;
        actualizarHUD();
        dibujar();

        if (nuevaX === fin.x && nuevaY === fin.y) {
            ganarJuego();
        }
    }
}

function moverMovil(direccion) {
    switch (direccion) {
        case 'arriba': intentarMover(0, -1); break;
        case 'abajo': intentarMover(0, 1); break;
        case 'izquierda': intentarMover(-1, 0); break;
        case 'derecha': intentarMover(1, 0); break;
    }
}

// =========================
// EVENTOS DE TECLADO
// =========================
document.addEventListener('keydown', (e) => {
    // Si está en pantalla de inicio, Enter para jugar
    if (document.getElementById('pantallaJuego').style.display === 'none') {
        if (e.key === 'Enter') {
            comenzarJuego();
        }
        return;
    }

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
            e.preventDefault();
            intentarMover(0, -1);
            break;
        case 'ArrowDown':
        case 's':
        case 'S':
            e.preventDefault();
            intentarMover(0, 1);
            break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
            e.preventDefault();
            intentarMover(-1, 0);
            break;
        case 'ArrowRight':
        case 'd':
        case 'D':
            e.preventDefault();
            intentarMover(1, 0);
            break;
    }
});

// =========================
// BOTONES DE ACCIÓN
// =========================
function nuevoLaberinto() {
    detenerCronometro();
    ocultarResultado();
    generandoParticulas();
    generarLaberinto();
}

function reiniciar() {
    ocultarResultado();
    personaje = { x: inicio.x, y: inicio.y };
    pasos = 0;
    juegoGanado = false;
    mostrandoOptimo = false;
    caminoOptimo = [];
    iniciarCronometro();
    actualizarHUD();
    dibujar();
}

function mostrarCaminoOptimo() {
    if (caminoOptimo.length === 0) {
        caminoOptimo = bfs(inicio.x, inicio.y, fin.x, fin.y);
    }
    
    if (caminoOptimo && caminoOptimo.length > 0) {
        mostrandoOptimo = !mostrandoOptimo;
        dibujar();
        
        if (mostrandoOptimo) {
            setTimeout(() => {
                const optimoPasos = caminoOptimo.length - 1;
                const diferencia = pasos - optimoPasos;
                let mensaje = `Camino óptimo: ${optimoPasos} pasos. `;
                
                if (juegoGanado) {
                    if (diferencia === 0) {
                        mensaje += `¡PERFECTO! 🎯`;
                    } else {
                        mensaje += `Tú diste ${pasos} pasos (+${diferencia}).`;
                    }
                } else {
                    mensaje += `¡Intenta igualarlo o superarlo!`;
                }
                
                alert(mensaje);
            }, 100);
        }
    }
}

// =========================
// VICTORIA
// =========================
function ganarJuego() {
    juegoGanado = true;
    detenerCronometro();

    actualizarHUD();

    setTimeout(() => {
        mostrarResultado();
    }, 500);
}

// =========================
// CRONÓMETRO
// =========================
function iniciarCronometro() {
    tiempoInicio = Date.now();
    cronometro = setInterval(actualizarTiempo, 1000);
}

function detenerCronometro() {
    if (cronometro) {
        clearInterval(cronometro);
        cronometro = null;
    }
}

function actualizarTiempo() {
    const segundos = Math.floor((Date.now() - tiempoInicio) / 1000);
    const mins = Math.floor(segundos / 60).toString().padStart(2, '0');
    const secs = (segundos % 60).toString().padStart(2, '0');
    document.getElementById('tiempo').textContent = `${mins}:${secs}`;
}

// =========================
// HUD
// =========================
function actualizarHUD() {
    document.getElementById('pasos').textContent = pasos;
    document.getElementById('record').textContent = jugadorActual && jugadorActual.mejorPasos !== null ? jugadorActual.mejorPasos : '-';
}

// =========================
// EFECTOS VISUALES
// =========================
function generandoParticulas() {
    const emojis = ['🎉', '✨', '🌟', '💫', '⭐'];
    
    for (let i = 0; i < 15; i++) {
        const part = document.createElement('div');
        part.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        part.style.position = 'fixed';
        part.style.left = Math.random() * 100 + 'vw';
        part.style.top = '-50px';
        part.style.fontSize = Math.random() * 20 + 20 + 'px';
        part.style.pointerEvents = 'none';
        part.style.zIndex = '9999';
        part.style.transition = 'all 2.5s ease-out';
        
        document.body.appendChild(part);
        
        setTimeout(() => {
            part.style.top = '110vh';
            part.style.transform = `rotate(${Math.random() * 720}deg) translateX(${(Math.random() - 0.5) * 200}px)`;
            part.style.opacity = '0';
        }, 50);
        
        setTimeout(() => {
            part.remove();
        }, 2600);
    }
}

// =========================
// INICIALIZACIÓN
// =========================
mostrarPantallaInicio();

// Auto-focus en el input de nombre
document.getElementById('nombreJugador').focus();
