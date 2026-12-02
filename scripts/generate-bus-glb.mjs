import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Polyfill FileReader for Three.js GLTFExporter in Node
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        if (this.onloadend) this.onloadend({ target: this });
        if (this.onload) this.onload({ target: this });
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        const b64 = Buffer.from(buf).toString('base64');
        this.result = `data:${blob.type || 'application/octet-stream'};base64,${b64}`;
        if (this.onloadend) this.onloadend({ target: this });
        if (this.onload) this.onload({ target: this });
      });
    }
  };
}

function addBox(parent, name, w, h, d, x, y, z, material) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, material);
  mesh.name = name;
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function buildBusShell() {
  const root = new THREE.Group();
  root.name = 'SunSeatCoachShell';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    metalness: 0.18,
    roughness: 0.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2d162c'),
    metalness: 0.3,
    roughness: 0.55,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#db2777'),
    metalness: 0.2,
    roughness: 0.35,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1e293b'),
    roughness: 0.85,
  });
  const aisleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#334155'),
    roughness: 0.9,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#7dd3fc'),
    transparent: true,
    opacity: 0.24,
    roughness: 0.1,
    metalness: 0.1,
  });
  const roofFrameMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#cbd5e1'),
    transparent: true,
    opacity: 0.35,
    roughness: 0.4,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#111827'),
    roughness: 0.85,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#94a3b8'),
    metalness: 0.8,
    roughness: 0.25,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fef08a'),
    emissive: new THREE.Color('#fde047'),
    emissiveIntensity: 0.65,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ef4444'),
    emissive: new THREE.Color('#dc2626'),
    emissiveIntensity: 0.5,
  });

  // Main chassis floor (length 11.2m, width 2.5m)
  addBox(root, 'ChassisFloor', 2.48, 0.18, 11.2, 0, 0.52, 0, floorMat);
  // Central aisle runner
  addBox(root, 'AisleRunner', 0.46, 0.02, 9.4, 0, 0.62, 0.35, aisleMat);

  // Lower body skirts (Left & Right)
  addBox(root, 'LeftLowerBody', 0.08, 0.95, 11.2, -1.24, 0.98, 0, bodyMat);
  addBox(root, 'RightLowerBody', 0.08, 0.95, 11.2, 1.24, 0.98, 0, bodyMat);
  // Teal livery accent stripes
  addBox(root, 'LeftStripe', 0.09, 0.12, 10.9, -1.245, 1.05, 0, accentMat);
  addBox(root, 'RightStripe', 0.09, 0.12, 10.9, 1.245, 1.05, 0, accentMat);

  // Front fascia, bumper, headlights & windshield (Front = -Z)
  addBox(root, 'FrontBumper', 2.48, 0.42, 0.18, 0, 0.64, -5.58, trimMat);
  addBox(root, 'FrontMask', 2.48, 0.82, 0.12, 0, 1.02, -5.56, bodyMat);
  addBox(root, 'FrontAccent', 2.1, 0.14, 0.14, 0, 1.08, -5.57, accentMat);
  addBox(root, 'HeadlightLeft', 0.32, 0.16, 0.06, -0.92, 0.8, -5.61, headlightMat);
  addBox(root, 'HeadlightRight', 0.32, 0.16, 0.06, 0.92, 0.8, -5.61, headlightMat);
  addBox(root, 'FrontWindshield', 2.34, 1.05, 0.06, 0, 1.92, -5.54, glassMat);
  addBox(root, 'FrontHeader', 2.48, 0.16, 0.22, 0, 2.52, -5.5, bodyMat);

  // Side mirrors
  addBox(root, 'MirrorLeftArm', 0.22, 0.04, 0.04, -1.36, 1.85, -5.45, trimMat);
  addBox(root, 'MirrorLeftGlass', 0.06, 0.26, 0.14, -1.46, 1.82, -5.45, trimMat);
  addBox(root, 'MirrorRightArm', 0.22, 0.04, 0.04, 1.36, 1.85, -5.45, trimMat);
  addBox(root, 'MirrorRightGlass', 0.06, 0.26, 0.14, 1.46, 1.82, -5.45, trimMat);

  // Rear bulkhead, bumper & taillights (Rear = +Z)
  addBox(root, 'RearWallLower', 2.48, 1.1, 0.12, 0, 1.08, 5.56, bodyMat);
  addBox(root, 'RearWindow', 2.2, 0.85, 0.06, 0, 2.02, 5.56, glassMat);
  addBox(root, 'RearHeader', 2.48, 0.18, 0.16, 0, 2.52, 5.54, bodyMat);
  addBox(root, 'TaillightLeft', 0.3, 0.16, 0.06, -0.95, 0.85, 5.61, taillightMat);
  addBox(root, 'TaillightRight', 0.3, 0.16, 0.06, 0.95, 0.85, 5.61, taillightMat);

  // Window pillars + continuous translucent windows along Left & Right
  const pillarZs = [-5.45, -4.15, -2.55, -0.95, 0.65, 2.25, 3.85, 5.45];
  pillarZs.forEach((z, idx) => {
    addBox(root, `LeftPillar_${idx}`, 0.09, 1.05, 0.12, -1.24, 1.98, z, trimMat);
    addBox(root, `RightPillar_${idx}`, 0.09, 1.05, 0.12, 1.24, 1.98, z, trimMat);
  });

  // Left and right panoramic glass panes
  addBox(root, 'LeftWindowsGlass', 0.03, 0.96, 10.75, -1.23, 1.96, 0, glassMat);
  addBox(root, 'RightWindowsGlass', 0.03, 0.96, 10.75, 1.23, 1.96, 0, glassMat);

  // Cutaway roof side rails (keeps roof completely open in the middle so seats are crystal clear)
  addBox(root, 'LeftRoofRail', 0.18, 0.14, 11.2, -1.18, 2.52, 0, bodyMat);
  addBox(root, 'RightRoofRail', 0.18, 0.14, 11.2, 1.18, 2.52, 0, bodyMat);
  // Subtle translucent roof crossbars for structural silhouette
  [-4.15, -0.95, 2.25, 5.4].forEach((z, idx) => {
    addBox(root, `RoofCrossbar_${idx}`, 2.24, 0.05, 0.12, 0, 2.56, z, roofFrameMat);
  });

  // Driver cabin: dashboard, steering wheel & driver seat (Right-hand drive standard in India, X = +0.72, Z = -4.85)
  addBox(root, 'DriverDashboard', 1.15, 0.55, 0.48, 0.58, 0.88, -5.22, trimMat);
  addBox(root, 'DriverSeatBase', 0.46, 0.34, 0.44, 0.66, 0.78, -4.75, trimMat);
  addBox(root, 'DriverSeatBack', 0.44, 0.68, 0.1, 0.66, 1.18, -4.54, trimMat);
  addBox(root, 'CabinDivider', 1.05, 0.9, 0.06, -0.68, 1.05, -4.35, trimMat);

  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 10, 24), trimMat);
  wheelRing.name = 'SteeringWheel';
  wheelRing.position.set(0.66, 1.18, -5.06);
  wheelRing.rotation.x = Math.PI * 0.3;
  root.add(wheelRing);

  // Four wheels
  const wheelCoords = [
    [-1.18, 0.42, -3.55],
    [1.18, 0.42, -3.55],
    [-1.18, 0.42, 3.35],
    [1.18, 0.42, 3.35],
  ];
  wheelCoords.forEach(([x, y, z], idx) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 24), tireMat);
    tire.name = `WheelTire_${idx}`;
    tire.rotation.z = Math.PI / 2;
    tire.position.set(x, y, z);
    root.add(tire);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.27, 16), rimMat);
    rim.name = `WheelRim_${idx}`;
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, y, z);
    root.add(rim);
  });

  return root;
}

async function main() {
  const outDir = path.resolve(process.cwd(), 'public', 'models');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'bus-shell.glb');

  const scene = new THREE.Scene();
  scene.add(buildBusShell());

  const exporter = new GLTFExporter();
  const glbBuffer = await exporter.parseAsync(scene, { binary: true });
  fs.writeFileSync(outFile, Buffer.from(glbBuffer));
  const stats = fs.statSync(outFile);
  console.log(`Generated ${outFile} (${(stats.size / 1024).toFixed(1)} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
