import * as THREE from "three";

// ================================
// Scene
// ================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// ================================
// Camera
// ================================

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 20, 25);

// ================================
// Renderer
// ================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

// ================================
// Lights
// ================================

const ambient = new THREE.AmbientLight(
    0xffffff,
    1.2
);

scene.add(ambient);

const sun = new THREE.DirectionalLight(
    0xffffff,
    1.4
);

sun.position.set(40, 80, 30);

sun.castShadow = true;

scene.add(sun);

// ================================
// Block Materials
// ================================

const grassMaterial = new THREE.MeshLambertMaterial({
    color: 0x4caf50
});

const dirtMaterial = new THREE.MeshLambertMaterial({
    color: 0x8b5a2b
});

const stoneMaterial = new THREE.MeshLambertMaterial({
    color: 0x777777
});

// ================================
// Cube Geometry
// ================================

const cube = new THREE.BoxGeometry(1,1,1);

// ================================
// World Generation
// ================================

const WORLD_SIZE = 20;

for(let x=-WORLD_SIZE;x<WORLD_SIZE;x++){

    for(let z=-WORLD_SIZE;z<WORLD_SIZE;z++){

        const height =
            Math.floor(
                Math.sin(x*0.35)*2 +
                Math.cos(z*0.28)*2
            );

        for(let y=-3;y<=height;y++){

            let material;

            if(y===height){

                material = grassMaterial;

            }else if(y>height-3){

                material = dirtMaterial;

            }else{

                material = stoneMaterial;

            }

            const block =
                new THREE.Mesh(
                    cube,
                    material
                );

            block.position.set(
                x,
                y,
                z
            );

            block.castShadow = true;
            block.receiveShadow = true;

            scene.add(block);

        }

    }

}

// ================================
// Simple Controls
// ================================

const keys = {};

window.addEventListener("keydown",(e)=>{
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup",(e)=>{
    keys[e.key.toLowerCase()] = false;
});

// ================================
// Resize
// ================================

window.addEventListener("resize",()=>{

    camera.aspect =
        window.innerWidth /
        window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});
// ================================
// Movement Settings
// ================================

let yaw = 0;
let pitch = 0;

const moveSpeed = 0.12;
const mouseSensitivity = 0.002;

// ================================
// Pointer Lock
// ================================

const loading = document.getElementById('loading');

document.body.addEventListener('click', () => {
    document.body.requestPointerLock();
});

document.addEventListener('pointerlockchange', () => {

    if(document.pointerLockElement === document.body){

        loading.style.display = 'none';

    }else{

        loading.style.display = 'block';

    }

});

// ================================
// Mouse Look
// ================================

document.addEventListener('mousemove', (e) => {

    if(document.pointerLockElement !== document.body) return;

    yaw -= e.movementX * mouseSensitivity;
    pitch -= e.movementY * mouseSensitivity;

    const limit = Math.PI / 2 - 0.05;

    pitch = Math.max(-limit, Math.min(limit, pitch));

});

// ================================
// Player Movement
// ================================

function updateMovement(){

    const forward = new THREE.Vector3(
        Math.sin(yaw),
        0,
        Math.cos(yaw)
    );

    const right = new THREE.Vector3(
        Math.cos(yaw),
        0,
        -Math.sin(yaw)
    );

    if(keys['w']) camera.position.addScaledVector(forward, moveSpeed);
    if(keys['s']) camera.position.addScaledVector(forward, -moveSpeed);

    if(keys['a']) camera.position.addScaledVector(right, -moveSpeed);
    if(keys['d']) camera.position.addScaledVector(right, moveSpeed);

    if(keys[' ']) camera.position.y += moveSpeed;
    if(keys['shift']) camera.position.y -= moveSpeed;

}

// ================================
// Camera Rotation
// ================================

function updateCameraRotation(){

    camera.rotation.order = 'YXZ';

    camera.rotation.y = yaw;
    camera.rotation.x = pitch;

}

// ================================
// FPS Counter
// ================================

const fpsDiv = document.createElement('div');
fpsDiv.id = 'fps';
document.body.appendChild(fpsDiv);

let lastTime = performance.now();
let frames = 0;
let fps = 0;

// ================================
// Coordinates Display
// ================================

const coordsDiv = document.createElement('div');
coordsDiv.id = 'coords';
document.body.appendChild(coordsDiv);

// ================================
// Animation Loop
// ================================

function animate(){

    requestAnimationFrame(animate);

    updateMovement();
    updateCameraRotation();

    renderer.render(scene, camera);

    // FPS
    frames++;

    const now = performance.now();

    if(now - lastTime >= 1000){

        fps = frames;

        frames = 0;

        lastTime = now;

        fpsDiv.textContent = `FPS: ${fps}`;

    }

    coordsDiv.textContent =
        `X: ${camera.position.x.toFixed(1)}  ` +
        `Y: ${camera.position.y.toFixed(1)}  ` +
        `Z: ${camera.position.z.toFixed(1)}`;

}

animate();

// ================================
// Console Message
// ================================

console.log('Voxel Sandbox started');
