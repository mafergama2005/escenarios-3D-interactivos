import * as THREE from 'three';

import Stats from 'three/addons/libs/stats.module.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { Capsule } from 'three/addons/math/Capsule.js';

// ======================================================
// ESCENA
// ======================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a2e);
scene.fog = new THREE.Fog(0x1a1a2e, 0, 40);

// ======================================================
// CAMARA
// ======================================================

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.rotation.order = 'YXZ';

// ======================================================
// RENDERER
// ======================================================

const container = document.getElementById('container');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
container.appendChild(renderer.domElement);

// ======================================================
// STATS
// ======================================================

const stats = new Stats();
stats.dom.style.position = 'absolute';
stats.dom.style.top = '0px';
container.appendChild(stats.dom);

// ======================================================
// LUCES
// ======================================================

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

// ======================================================
// AYUDA VISUAL
// ======================================================

scene.add(new THREE.AxesHelper(5));

// ======================================================
// CLOCK
// ======================================================

const clock = new THREE.Clock();

// ======================================================
// PLAYER
// ======================================================

const playerCollider = new Capsule(
    new THREE.Vector3(0, 0.5, 0),
    new THREE.Vector3(0, 1.5, 0),
    0.35
);

const playerVelocity = new THREE.Vector3();
let playerOnFloor = true;
const GRAVITY = 30;

// ======================================================
// INPUTS
// ======================================================

const keyStates = {};

document.addEventListener('keydown', (e) => {
    keyStates[e.code] = true;
});

document.addEventListener('keyup', (e) => {
    keyStates[e.code] = false;
});

// ======================================================
// MUNDO / RAYCAST
// ======================================================

let sceneMeshes = [];
const groundRaycaster = new THREE.Raycaster();
const downVector = new THREE.Vector3(0, -1, 0);

// ======================================================
// PERSONAJE
// ======================================================

let character = null;
let mixer = null;
let currentAction = null;
const actions = {};

let characterOffsetY = 0;

const fbxLoader = new FBXLoader();
const CHARACTER_SCALE = 0.15;

// ======================================================
// CARGAR PERSONAJE
// ======================================================

fbxLoader.load(
    './assets/models/fbx/Character.fbx',
    (fbx) => {
        console.log('✅ PERSONAJE CARGADO');

        character = fbx;
        character.scale.setScalar(CHARACTER_SCALE);
        scene.add(character);

        character.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(character);
        characterOffsetY = -box.min.y;

        character.position.y += characterOffsetY;
        character.updateMatrixWorld(true);

        mixer = new THREE.AnimationMixer(character);

        loadAnimations();
    },
    undefined,
    (error) => {
        console.error('❌ ERROR CHARACTER:', error);
    }
);

// ======================================================
// ANIMACIONES
// ======================================================

function loadAnimations() {
    const animFiles = {
        idle: 'Idle.fbx',
        run: 'Run.fbx',
        runback: 'RunBack.fbx',
        jump: 'Jump.fbx',
        falling: 'Falling.fbx',
        throw: 'Throw.fbx'
    };

    for (const [name, file] of Object.entries(animFiles)) {
        fbxLoader.load(
            `./assets/models/fbx/${file}`,
            (anim) => {
                if (!anim.animations || anim.animations.length === 0) {
                    console.warn(`⚠ ${file} sin animaciones`);
                    return;
                }

                const clip = anim.animations[0];
                actions[name] = mixer.clipAction(clip);

                console.log(`✅ ${file} cargado`);

                if (name === 'idle') {
                    playAction('idle');
                }
            },
            undefined,
            (error) => {
                console.error(`❌ ERROR ${file}`, error);
            }
        );
    }
}

// ======================================================
// PLAY ACTION
// ======================================================

function playAction(name) {
    if (!actions[name]) return;
    if (currentAction === actions[name]) return;

    const previous = currentAction;
    currentAction = actions[name];

    if (previous) {
        currentAction.reset().crossFadeFrom(previous, 0.2, true).play();
    } else {
        currentAction.reset().play();
    }
}

// ======================================================
// ESCENARIO
// ======================================================

const gltfLoader = new GLTFLoader();
const blocker = document.getElementById('blocker');
const instructions = document.getElementById('instructions');

gltfLoader.load(
    './assets/models/cinema.glb',
    (gltf) => {
        console.log('✅ ESCENARIO CARGADO');

        const world = gltf.scene;
        scene.add(world);

        sceneMeshes = [];
        world.traverse((child) => {
            if (child.isMesh) {
                sceneMeshes.push(child);
                child.castShadow = false;
                child.receiveShadow = false;
            }
        });

        const box = new THREE.Box3().setFromObject(world);
        const center = box.getCenter(new THREE.Vector3());

        console.log('CENTRO:', center);

        // Arranque alto para que el raycast encuentre suelo debajo
        playerCollider.start.set(center.x, center.y + 20, center.z);
        playerCollider.end.set(center.x, center.y + 21, center.z);

        if (character) {
            character.position.copy(playerCollider.start);
            character.position.y += characterOffsetY;
        }

        camera.position.set(center.x, center.y + 5, center.z + 8);
        camera.lookAt(center.x, center.y + 1, center.z);

        instructions.innerHTML = `
            <p><strong>CLICK PARA JUGAR</strong></p>
            <p>
                WASD - Moverse<br>
                Mouse - Girar<br>
                Espacio - Saltar
            </p>
        `;
    },
    (progress) => {
        if (progress.total > 0) {
            const percent = Math.round((progress.loaded / progress.total) * 100);
            instructions.innerHTML = `<p>Cargando... ${percent}%</p>`;
        }
    },
    (error) => {
        console.error('❌ ERROR GLB:', error);
        instructions.innerHTML = `<p>Error cargando escenario</p>`;
    }
);

// ======================================================
// POINTER LOCK
// ======================================================

instructions.addEventListener('click', () => {
    document.body.requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === document.body) {
        blocker.style.display = 'none';
    } else {
        blocker.style.display = 'flex';
    }
});

// ======================================================
// ROTACION PERSONAJE
// ======================================================

document.addEventListener('mousemove', (event) => {
    if (document.pointerLockElement === document.body && character) {
        character.rotation.y -= event.movementX * 0.002;
    }
});

// ======================================================
// DIRECCIONES
// ======================================================

function getForwardVector() {
    if (!character) return new THREE.Vector3();

    return new THREE.Vector3(
        Math.sin(character.rotation.y),
        0,
        Math.cos(character.rotation.y)
    ).normalize();
}

function getSideVector() {
    const forward = getForwardVector();
    return new THREE.Vector3(-forward.z, 0, forward.x);
}

// ======================================================
// CONTROLES
// ======================================================

function controls(deltaTime) {
    if (!character) return;

    const speed = playerOnFloor ? 6 : 3;
    const speedDelta = deltaTime * speed;
    let moving = false;

    if (keyStates['KeyW']) {
        playerVelocity.add(getForwardVector().multiplyScalar(speedDelta));
        moving = true;
    }

    if (keyStates['KeyS']) {
        playerVelocity.add(getForwardVector().multiplyScalar(-speedDelta));
        moving = true;
    }

    if (keyStates['KeyA']) {
        playerVelocity.add(getSideVector().multiplyScalar(-speedDelta));
        moving = true;
    }

    if (keyStates['KeyD']) {
        playerVelocity.add(getSideVector().multiplyScalar(speedDelta));
        moving = true;
    }

    if (playerOnFloor && keyStates['Space']) {
        playerVelocity.y = 12;
        playerOnFloor = false;
    }

    if (!playerOnFloor) {
        playAction('jump');
    } else if (moving) {
        playAction('run');
    } else {
        playAction('idle');
    }
}

// ======================================================
// AJUSTAR AL SUELO DEL MAPA
// ======================================================

function snapPlayerToGround() {
    if (sceneMeshes.length === 0 || !character) return;

    const origin = new THREE.Vector3(
        playerCollider.start.x,
        playerCollider.start.y + 50,
        playerCollider.start.z
    );

    groundRaycaster.set(origin, downVector);

    const hits = groundRaycaster.intersectObjects(sceneMeshes, false);

    if (hits.length > 0) {
        const groundY = hits[0].point.y;

        const playerHeight = 1.0;

        playerCollider.start.y = groundY + 0.1;
        playerCollider.end.y = groundY + 0.1 + playerHeight;

        character.position.copy(playerCollider.start);
        character.position.y += characterOffsetY;

        playerOnFloor = true;
        playerVelocity.y = 0;
    }
}

// ======================================================
// UPDATE PLAYER
// ======================================================

function updatePlayer(deltaTime) {
    let damping = Math.exp(-4 * deltaTime) - 1;

    if (!playerOnFloor) {
        playerVelocity.y -= GRAVITY * deltaTime;
        damping *= 0.1;
    }

    playerVelocity.addScaledVector(playerVelocity, damping);

    const deltaPosition = playerVelocity.clone().multiplyScalar(deltaTime);
    playerCollider.translate(deltaPosition);

    if (sceneMeshes.length > 0) {
        snapPlayerToGround();
    }

    if (character) {
        character.position.copy(playerCollider.start);
        character.position.y += characterOffsetY;
    }
}

// ======================================================
// CAMARA TERCERA PERSONA
// ======================================================

const cameraOffset = new THREE.Vector3(0, 2, -4);

function updateCamera() {
    if (!character) return;

    const offset = cameraOffset.clone().applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        character.rotation.y
    );

    const targetPosition = character.position.clone().add(offset);
    camera.position.lerp(targetPosition, 0.1);

    camera.lookAt(
        character.position.clone().add(new THREE.Vector3(0, 1, 0))
    );
}

// ======================================================
// RESIZE
// ======================================================

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ======================================================
// LOOP
// ======================================================

renderer.setAnimationLoop(animate);

function animate() {
    const deltaTime = Math.min(0.05, clock.getDelta());

    if (mixer) {
        mixer.update(deltaTime);
    }

    controls(deltaTime);
    updatePlayer(deltaTime);
    updateCamera();

    renderer.render(scene, camera);
    stats.update();
}