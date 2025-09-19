let scene, camera, renderer;
let hotspots = [];
let avatarIndex = 0;

// Hotspot data (text only)
const hotspotData = [
  { position: {x: 10, y: 0, z: -30}, title: "History Gallery", desc: "This section displays ancient artifacts from different eras." },
  { position: {x: -20, y: 5, z: -25}, title: "Modern Art Wing", desc: "Contemporary works from global artists are displayed here." },
  { position: {x: 15, y: 2, z: 20}, title: "Sculpture Hall", desc: "Large sculptures are arranged chronologically in this hall." }
];

// Setup
function init() {
  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(75, window.innerWidth/window.innerHeight, 0.1, 1000);
  camera.position.set(0,0,0.1);

  renderer = new THREE.WebGLRenderer();
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.getElementById("container").appendChild(renderer.domElement);

  // Load 360 background
  const texture = new THREE.TextureLoader().load("assets/360.jpg");
  const geometry = new THREE.SphereGeometry(500, 60, 40);
  geometry.scale(-1, 1, 1); // invert sphere
  const material = new THREE.MeshBasicMaterial({ map: texture });
  const sphere = new THREE.Mesh(geometry, material);
  scene.add(sphere);

  // Add hotspots
  const hotspotMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  hotspotData.forEach((h, i) => {
    const hotspot = new THREE.Mesh(new THREE.SphereGeometry(2, 16, 16), hotspotMaterial);
    hotspot.position.set(h.position.x, h.position.y, h.position.z);
    hotspot.userData = { index: i };
    scene.add(hotspot);
    hotspots.push(hotspot);
  });

  window.addEventListener("resize", onWindowResize, false);
  document.addEventListener("click", onClick, false);

  animate();
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function onClick(event) {
  const mouse = new THREE.Vector2(
    (event.clientX / window.innerWidth) * 2 - 1,
    -(event.clientY / window.innerHeight) * 2 + 1
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);

  const intersects = raycaster.intersectObjects(hotspots);
  if (intersects.length > 0) {
    const i = intersects[0].object.userData.index;
    showPopup(i);
  }
}

function showPopup(i) {
  const data = hotspotData[i];
  document.getElementById("popup-title").innerText = data.title;
  document.getElementById("popup-desc").innerText = data.desc;
  document.getElementById("popup").classList.remove("hidden");
}

function closePopup() {
  document.getElementById("popup").classList.add("hidden");
}

// Avatar navigation (simple)
function moveNext() {
  avatarIndex = (avatarIndex + 1) % hotspotData.length;
  focusHotspot(avatarIndex);
}
function movePrev() {
  avatarIndex = (avatarIndex - 1 + hotspotData.length) % hotspotData.length;
  focusHotspot(avatarIndex);
}

function focusHotspot(i) {
  const target = hotspotData[i].position;
  camera.lookAt(new THREE.Vector3(target.x, target.y, target.z));
}

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

init();
