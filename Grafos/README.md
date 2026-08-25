# 🌟 Laberinto de Grafos - Proyecto Educativo Interactivo

# Estudiantes: Dylan - Susana 

## 📋 Descripción del Proyecto

Este proyecto es una **página web interactiva** que enseña el concepto de **Grafo** (estructura de datos) a través de un **mini juego tipo laberinto**. El usuario puede crear su propio laberinto aleatorio, mover un personaje desde un punto de inicio hasta la meta, y descubrir el camino más corto usando el algoritmo BFS (Búsqueda en Anchura).

El objetivo es que el estudiante **aprenda de forma visual y divertida** qué es un grafo, cómo funciona, y para qué se usa en la vida real.

---

## 🎯 ¿Qué es un Grafo?

Un **grafo** es una **estructura de datos no lineal** compuesta por un conjunto de **nodos** (o vértices) y **aristas** (o líneas) que conectan dichos nodos para representar **relaciones entre objetos**.

### Elementos principales:

| Elemento | Definición | Ejemplo |
|----------|------------|---------|
| **Nodo (Vértice)** | Es un punto que representa un elemento u objeto. | Una ciudad en un mapa, una persona en una red social. |
| **Arista (Borde)** | Es una línea que conecta dos nodos. Representa la relación entre ellos. | Una carretera entre dos ciudades, una amistad entre dos personas. |

### Visualización:

```
    🏠 (Nodo A)
       \
        \  (Arista)
         \
          🏫 (Nodo B) ─── 🏥 (Nodo C)
                              /
                             /
                          🏪 (Nodo D)
```

### Tipos de Grafos:

- **Dirigido**: las aristas tienen dirección (solo se puede ir en un sentido).
- **No dirigido**: las aristas no tienen dirección (se puede ir en ambos sentidos).
- **Con peso**: las aristas tienen un valor numérico (por ejemplo, distancia entre ciudades).
- **Sin peso**: las aristas solo indican conexión, sin valor adicional.

---

## 🌍 Usos en la vida real

Los grafos están presentes en muchas situaciones cotidianas:

1. **🗺️ Google Maps**: las ciudades son nodos y las carreteras son aristas con peso (distancia).
2. **👥 Redes sociales (Facebook, Instagram, X)**: cada usuario es un nodo y las amistades son aristas.
3. **🌐 Internet**: las páginas web son nodos y los enlaces entre ellas son aristas.
4. **🎮 Videojuegos**: los mapas con caminos y obstáculos se modelan como grafos.
5. **🚇 Transporte público**: las estaciones son nodos y las líneas de metro/autobús son aristas.

---

## 🎮 ¿Cómo funciona el juego?

El laberinto es una representación visual de un **grafo no dirigido**:

- Cada **celda/pasillo** del laberinto = un **nodo**.
- Cada **conexión** entre pasillos adyacentes = una **arista**.
- El algoritmo **BFS** (Búsqueda en Anchura) encuentra el camino más corto desde el nodo de inicio hasta el nodo final.

### Mecánica del juego:

1. El jugador **ingresa su nombre** en la pantalla de inicio.
2. Se genera un **laberinto aleatorio** con paredes y pasillos.
3. El jugador debe mover al personaje 🟡 desde el **inicio** 🟢 hasta la **meta** 🔴 usando las flechas del teclado.
4. Al llegar a la meta, el juego guarda el **récord** del jugador en una base de datos.
5. El jugador puede presionar **"Camino Óptimo"** para ver cuál era la ruta más corta en pasos.

---

## 🛠️ Tecnologías utilizadas

| Tecnología | Uso |
|------------|-----|
| **HTML5** | Estructura de la página |
| **CSS3** | Diseño visual, animaciones, glassmorphism, degradados |
| **JavaScript (Vanilla)** | Lógica del juego, generación del laberinto, algoritmo BFS |
| **LocalStorage** | Simulación de base de datos SQL para guardar récords por jugador |
| **Canvas API** | Renderizado del laberinto y animaciones |

---

## 📂 Estructura del proyecto

```
Grafos/
├── index.html      → Estructura HTML (pantalla de inicio + juego + resultados)
├── style.css       → Estilos visuales y animaciones
├── script.js       → Lógica del juego + base de datos + algoritmo BFS
└── README.md       → Este archivo (documentación)
```

### Descripción de cada archivo:

- **`index.html`**: Contiene toda la estructura de la página. Tiene tres pantallas:
  - Pantalla de inicio (nombre, explicación del grafo, reglas, tabla de récords).
  - Pantalla de juego (laberinto, controles, estadísticas).
  - Pantalla de resultados (estadísticas finales, opciones para jugar de nuevo).

- **`style.css`**: Contiene todos los estilos visuales:
  - Diseño glassmorphism con `backdrop-filter`.
  - Animaciones de fondo (estrellas titilando, degradado animado).
  - Estilos responsive para celular y computadora.
  - Colores vibrantes y temáticos.

- **`script.js`**: Contiene toda la lógica:
  - Clase `BaseDatos` (simula SQL con localStorage).
  - Generación del laberinto con algoritmo DFS (Recursive Backtracker).
  - Algoritmo BFS para encontrar el camino óptimo.
  - Sistema de récords por jugador.
  - Controles de teclado y pantalla táctil.
  - Sistema de partículas y animaciones.

---

## 🧠 Algoritmos utilizados

### 1. Generación del laberinto (Randomized DFS)

Se usa el algoritmo **Recursive Backtracker** para generar un laberinto perfecto (siempre hay un camino entre cualquier par de celdas).

```
1. Empezar desde una celda aleatoria.
2. Marcarla como visitada.
3. Buscar vecinos no visitados.
4. Si hay vecinos:
   a. Elegir uno al azar.
   b. Abrir la pared entre la celda actual y el vecino.
   c. Repetir desde el vecino.
5. Si no hay vecinos, retroceder (backtrack).
```

### 2. Búsqueda del camino óptimo (BFS)

El algoritmo **BFS (Breadth-First Search)** explora el grafo por niveles. Garantiza encontrar el camino con menor número de pasos.

```
1. Crear una cola con el nodo inicial.
2. Mientras la cola no esté vacía:
   a. Sacar el primer nodo de la cola.
   b. Si es el nodo final, retornar el camino.
   c. Agregar todos los vecinos no visitados a la cola.
3. Si no se encuentra, no hay camino.
```

---

## 💾 Base de datos

La aplicación simula una **base de datos SQL** usando `localStorage` del navegador.

### Tabla `jugadores`:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | INTEGER | Identificador único |
| `nombre` | TEXT | Nombre del jugador |
| `mejorPasos` | INTEGER | Récord de menor número de pasos |
| `partidasJugadas` | INTEGER | Total de partidas iniciadas |
| `partidasGanadas` | INTEGER | Total de partidas ganadas |
| `fechaCreacion` | TEXT | Fecha de registro |

### Operaciones SQL implementadas:

- **SELECT**: buscar jugador por nombre.
- **INSERT**: crear nuevo jugador.
- **UPDATE**: actualizar récord al ganar.
- **ORDER BY**: obtener top 5 mejores jugadores.
- **DELETE**: opción para borrar todos los datos (botón "Borrar Datos").

---

## 🎨 Características de diseño

- ✨ Fondo animado con degradado de colores (púrpura-rosa).
- ⭐ Estrellas titilando en el fondo.
- 🎯 Título con letras animadas en arcoíris.
- 🌟 Glassmorphism en tarjetas y HUD.
- 🎉 Animaciones de victoria con partículas.
- 📱 Diseño responsive (se adapta a celular y computadora).
- 🎮 D-Pad táctil para jugar en celular.
- 💜 Colores vibrantes y temática espacial.

---

## 🚀 Cómo usar el proyecto

1. Abre el archivo `index.html` en cualquier navegador moderno (Chrome, Firefox, Edge, Safari).
2. En la pantalla de inicio:
   - Lee la explicación del grafo y las reglas.
   - Escribe tu nombre.
   - Presiona **"JUGAR"** o la tecla **Enter**.
3. En la pantalla de juego:
   - Usa las **flechas del teclado** (↑↓←→) o **WASD** para mover al personaje.
   - Al llegar a la meta, verás tu resultado.
4. En la pantalla de resultados puedes:
   - Jugar otra vez con el mismo nombre.
   - Cambiar de jugador.
   - Volver al inicio para ver la tabla de récords.

---

## 📚 Conceptos educativos cubiertos

- ✅ Definición de grafo
- ✅ Nodos (vértices) y aristas (bordes)
- ✅ Tipos de grafos (dirigidos, no dirigidos, con peso)
- ✅ Aplicaciones en la vida real
- ✅ Algoritmo BFS (Búsqueda en Anchura)
- ✅ Concepto de camino más corto
- ✅ Persistencia de datos (base de datos SQL simulada)

---

## 👨‍💻 Autor

Proyecto educativo creado como material de aprendizaje interactivo sobre estructuras de datos no lineales.

---

## 📄 Licencia

Proyecto de uso educativo libre.
