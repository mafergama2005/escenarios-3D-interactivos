# Hallway FPS 🎮

Proyecto de videojuego en primera/tercera persona desarrollado con **Three.js**, utilizando un escenario 3D descargado de Sketchfab y un personaje animado de Mixamo.

---

## Tecnologías utilizadas

- [Three.js](https://threejs.org/) — Motor 3D para WebGL
- [Mixamo](https://www.mixamo.com/) — Personaje y animaciones 3D
- [Sketchfab](https://sketchfab.com/) — Escenario 3D (Low Poly Cinema)
- JavaScript ES Modules
- HTML5 / CSS3

---

## Estructura del proyecto

hallway-scenario/
├── assets/
│   ├── img/
│   │   └── favicon.png
│   ├── js/
│   │   └── main.js
│   ├── models/
│   │   ├── cinema.glb
│   │   └── fbx/
│   │       ├── Character.fbx
│   │       ├── Idle.fbx
│   │       ├── Run.fbx
│   │       ├── RunBack.fbx
│   │       ├── Jump.fbx
│   │       ├── Falling.fbx
│   │       └── Throw.fbx
│   └── syles/
│       └── main.css
└── index.html

---

## Controles

| Tecla | Acción |
|---|---|
| `W` | Avanzar |
| `S` | Retroceder |
| `A` | Moverse a la izquierda |
| `D` | Moverse a la derecha |
| `Espacio` | Saltar |
| `Ratón` | Girar al personaje |
| `Clic` | Lanzar pirámide |
| `Esc` | Pausar / soltar el ratón |

---

## Animaciones

El personaje cuenta con las siguientes animaciones que se activan automáticamente según el estado del jugador:

- **Idle** — Cuando el personaje está quieto
- **Run** — Al moverse hacia adelante o los lados
- **RunBack** — Al moverse hacia atrás
- **Jump** — Al saltar
- **Falling** — Al caer
- **Throw** — Al lanzar una pirámide

---

## Cómo ejecutar

1. Clona o descarga el proyecto
2. Ábrelo con **Live Server** en VS Code
3. Navega a `http://127.0.0.1:5500/index.html`
4. Haz clic en la pantalla para comenzar a jugar

> No requiere instalación de dependencias. Las librerías de Three.js se cargan desde CDN.

---

## Créditos

- Escenario: [Low Poly Cinema](https://sketchfab.com/3d-models/low-poly-cinema-b7e7bdff0f0446b49c8c43643b160dd3) — Sketchfab
- Personaje y animaciones: [Mixamo](https://www.mixamo.com/) — Adobe