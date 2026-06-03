import WindowManager from './WindowManager.js'

const THREE = window.THREE;

let camera, scene, renderer, world;
let cubes = [];
let pixelRatio = window.devicePixelRatio || 1;

let sceneOffset = { x: 0, y: 0 };
let sceneOffsetTarget = { x: 0, y: 0 };

// use start of day as time baseline so all windows stay in sync
let dayStart = new Date();
dayStart.setHours(0, 0, 0, 0);
dayStart = dayStart.getTime();

let windowManager;
let isReady = false;

function getTime() {
	return (Date.now() - dayStart) / 1000;
}

// clear localStorage if ?clear is in the URL
if (new URLSearchParams(window.location.search).get("clear")) {
	localStorage.clear();
} else {
	// some browsers preload pages — only init when the tab is actually visible
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState !== "hidden" && !isReady) {
			init();
		}
	});

	window.onload = () => {
		if (document.visibilityState !== "hidden") {
			init();
		}
	};
}

function init() {
	isReady = true;

	// slight delay so window.screenLeft/screenTop report correct values
	setTimeout(() => {
		setupScene();
		setupWindowManager();
		resize();
		updateOffset(false);
		render();
		window.addEventListener("resize", resize);
	}, 500);
}

function setupScene() {
	scene = new THREE.Scene();
	scene.background = new THREE.Color(0);

	camera = new THREE.OrthographicCamera(0, window.innerWidth, 0, window.innerHeight, -10000, 10000);
	camera.position.z = 2.5;
	scene.add(camera);

	renderer = new THREE.WebGLRenderer({ antialias: true, depthBuffer: true });
	renderer.setPixelRatio(pixelRatio);
	renderer.domElement.id = "scene";
	document.body.appendChild(renderer.domElement);

	world = new THREE.Object3D();
	scene.add(world);
}

function setupWindowManager() {
	windowManager = new WindowManager();
	windowManager.setWinShapeChangeCallback(updateOffset);
	windowManager.setWinChangeCallback(rebuildCubes);

	windowManager.init({ project: "multiWindowScene" });
	rebuildCubes();
}

function rebuildCubes() {
	let windows = windowManager.getWindows();

	// clear old cubes
	cubes.forEach(c => world.remove(c));
	cubes = [];

	// create one cube per open window
	for (let i = 0; i < windows.length; i++) {
		let win = windows[i];

		let color = new THREE.Color();
		color.setHSL(i * 0.1, 1.0, 0.5);

		let size = 100 + i * 50;
		let geometry = new THREE.BoxGeometry(size, size, size);
		let material = new THREE.MeshBasicMaterial({ color: color, wireframe: true });
		let cube = new THREE.Mesh(geometry, material);

		cube.position.x = win.shape.x + win.shape.w / 2;
		cube.position.y = win.shape.y + win.shape.h / 2;

		world.add(cube);
		cubes.push(cube);
	}
}

function updateOffset(smooth = true) {
	sceneOffsetTarget = { x: -window.screenX, y: -window.screenY };
	if (!smooth) sceneOffset = { ...sceneOffsetTarget };
}

function render() {
	let t = getTime();
	let smoothing = 0.05;

	windowManager.update();

	// smoothly move world to match this window's screen position
	sceneOffset.x += (sceneOffsetTarget.x - sceneOffset.x) * smoothing;
	sceneOffset.y += (sceneOffsetTarget.y - sceneOffset.y) * smoothing;

	world.position.x = sceneOffset.x;
	world.position.y = sceneOffset.y;

	let windows = windowManager.getWindows();

	for (let i = 0; i < cubes.length; i++) {
		let cube = cubes[i];
		let win = windows[i];

		let targetX = win.shape.x + win.shape.w / 2;
		let targetY = win.shape.y + win.shape.h / 2;

		// ease cube towards window center
		cube.position.x += (targetX - cube.position.x) * smoothing;
		cube.position.y += (targetY - cube.position.y) * smoothing;

		cube.rotation.x = t * 0.5;
		cube.rotation.y = t * 0.3;
	}

	renderer.render(scene, camera);
	requestAnimationFrame(render);
}

function resize() {
	let w = window.innerWidth;
	let h = window.innerHeight;

	camera = new THREE.OrthographicCamera(0, w, 0, h, -10000, 10000);
	camera.updateProjectionMatrix();
	renderer.setSize(w, h);
}
