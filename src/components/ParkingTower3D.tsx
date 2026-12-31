import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ActiveTransfer, ParkingSlot } from '../types/parking';
import { TOTAL_LEVELS } from '../hooks/useParkingSystem';

interface ParkingTower3DProps {
  slots: ParkingSlot[];
  selectedLevel: number;
  selectedSlotId: string | null;
  activeTransfer: ActiveTransfer | null;
  emergencyStop?: boolean;
  onSelectSlot?: (slot: ParkingSlot) => void;
  variant?: 'hero' | 'interactive';
  className?: string;
}

const LEVEL_HEIGHT = 1.65;
const WING_OFFSET_X = 3.2;
const BAY_SPACING_Z = 2.35;

function getBayZ(bay: number): number {
  // bay 1 -> -2.35, bay 2 -> 0, bay 3 -> +2.35
  return (bay - 2) * BAY_SPACING_Z;
}

function getWingX(wing: 'A' | 'B'): number {
  return wing === 'A' ? -WING_OFFSET_X : WING_OFFSET_X;
}

function createCarMesh(colorHex: string): THREE.Group {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(colorHex),
    metalness: 0.65,
    roughness: 0.25,
  });

  const cabinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#071318'),
    metalness: 0.9,
    roughness: 0.1,
  });

  const wheelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#0f172a'),
    roughness: 0.8,
  });

  const headlightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#67e8f9'),
  });

  const taillightMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fb7185'),
  });

  // Lower chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.36, 0.82), bodyMat);
  chassis.position.y = 0.28;
  chassis.castShadow = true;
  car.add(chassis);

  // Cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.28, 0.72), cabinMat);
  cabin.position.set(-0.05, 0.56, 0);
  car.add(cabin);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 14);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelPositions: [number, number, number][] = [
    [-0.48, 0.14, 0.41],
    [0.48, 0.14, 0.41],
    [-0.48, 0.14, -0.41],
    [0.48, 0.14, -0.41],
  ];
  for (const [wx, wy, wz] of wheelPositions) {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.set(wx, wy, wz);
    car.add(wheel);
  }

  // Headlights & Taillights
  const hlGeo = new THREE.BoxGeometry(0.05, 0.08, 0.16);
  const hl1 = new THREE.Mesh(hlGeo, headlightMat);
  hl1.position.set(0.78, 0.3, 0.26);
  const hl2 = new THREE.Mesh(hlGeo, headlightMat);
  hl2.position.set(0.78, 0.3, -0.26);
  car.add(hl1, hl2);

  const tl1 = new THREE.Mesh(hlGeo, taillightMat);
  tl1.position.set(-0.78, 0.3, 0.26);
  const tl2 = new THREE.Mesh(hlGeo, taillightMat);
  tl2.position.set(-0.78, 0.3, -0.26);
  car.add(tl1, tl2);

  return car;
}

export const ParkingTower3D: React.FC<ParkingTower3DProps> = ({
  slots,
  selectedLevel,
  selectedSlotId,
  activeTransfer,
  emergencyStop = false,
  onSelectSlot,
  variant = 'interactive',
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredSlotId, setHoveredSlotId] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<'iso' | 'front' | 'top'>('iso');

  // Refs to keep Three.js animation loop synced with latest React props without recreating scene
  const slotsRef = useRef(slots);
  const selectedLevelRef = useRef(selectedLevel);
  const selectedSlotIdRef = useRef(selectedSlotId);
  const activeTransferRef = useRef(activeTransfer);
  const emergencyStopRef = useRef(emergencyStop);
  const onSelectSlotRef = useRef(onSelectSlot);

  slotsRef.current = slots;
  selectedLevelRef.current = selectedLevel;
  selectedSlotIdRef.current = selectedSlotId;
  activeTransferRef.current = activeTransfer;
  emergencyStopRef.current = emergencyStop;
  onSelectSlotRef.current = onSelectSlot;

  const hoveredSlot = hoveredSlotId ? slots.find((s) => s.id === hoveredSlotId) : null;

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    if (cameraPreset === 'iso') {
      cam.position.set(11.5, 9.2, 12.2);
      ctrl.target.set(0, 4.2, 0);
    } else if (cameraPreset === 'front') {
      cam.position.set(0, 5.2, 15.5);
      ctrl.target.set(0, 4.2, 0);
    } else if (cameraPreset === 'top') {
      cam.position.set(0.1, 17.5, 4.5);
      ctrl.target.set(0, 4.0, 0);
    }
    ctrl.update();
  }, [cameraPreset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#030708', 0.022);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    if (variant === 'hero') {
      camera.position.set(10.5, 8.2, 11.2);
    } else {
      camera.position.set(11.5, 9.2, 12.2);
    }
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 4.2, 0);
    controls.minDistance = 7;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    if (variant === 'hero') {
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.85;
      controls.enableZoom = false;
    }
    controlsRef.current = controls;

    // Lighting
    const ambientLight = new THREE.AmbientLight('#94a3b8', 0.7);
    scene.add(ambientLight);

    const mainDirLight = new THREE.DirectionalLight('#ecfeff', 1.5);
    mainDirLight.position.set(10, 18, 12);
    mainDirLight.castShadow = true;
    mainDirLight.shadow.mapSize.width = 1024;
    mainDirLight.shadow.mapSize.height = 1024;
    scene.add(mainDirLight);

    const emeraldRim = new THREE.PointLight('#10b981', 12, 26);
    emeraldRim.position.set(-8, 6, -6);
    scene.add(emeraldRim);

    const cyanRim = new THREE.PointLight('#06b6d4', 12, 26);
    cyanRim.position.set(8, 8, 8);
    scene.add(cyanRim);

    // Ground base & entry/exit lane
    const groundGeo = new THREE.CylinderGeometry(8.5, 9.2, 0.3, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#060d10',
      metalness: 0.7,
      roughness: 0.35,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.15;
    ground.receiveShadow = true;
    scene.add(ground);

    const gridHelper = new THREE.GridHelper(22, 22, '#0d9488', '#082026');
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);

    // Entry & Exit driveway strip
    const laneMat = new THREE.MeshStandardMaterial({
      color: '#0b181d',
      metalness: 0.5,
      roughness: 0.6,
    });
    const lane = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 14), laneMat);
    lane.position.set(0, 0.02, 0);
    scene.add(lane);

    // Glowing entry/exit guide strips
    const entryStripMat = new THREE.MeshBasicMaterial({ color: '#10b981' });
    const entryStripL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 4.5), entryStripMat);
    entryStripL.position.set(-0.95, 0.03, 4.5);
    const entryStripR = entryStripL.clone();
    entryStripR.position.x = 0.95;
    scene.add(entryStripL, entryStripR);

    const exitStripMat = new THREE.MeshBasicMaterial({ color: '#22d3ee' });
    const exitStripL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 4.5), exitStripMat);
    exitStripL.position.set(-0.95, 0.03, -4.5);
    const exitStripR = exitStripL.clone();
    exitStripR.position.x = 0.95;
    scene.add(exitStripL, exitStripR);

    // Structural Pillars
    const towerHeight = TOTAL_LEVELS * LEVEL_HEIGHT + 1.1;
    const pillarGeo = new THREE.BoxGeometry(0.24, towerHeight, 0.24);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: '#0f2229',
      metalness: 0.85,
      roughness: 0.2,
    });
    const pillarCoords: [number, number][] = [
      [-4.6, -3.5],
      [4.6, -3.5],
      [-4.6, 3.5],
      [4.6, 3.5],
      [-1.35, -3.5],
      [1.35, -3.5],
      [-1.35, 3.5],
      [1.35, 3.5],
    ];
    for (const [px, pz] of pillarCoords) {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(px, towerHeight / 2, pz);
      scene.add(pillar);
    }

    // Central elevator vertical guide rails with cyan neon accents
    const railGeo = new THREE.BoxGeometry(0.12, towerHeight, 0.12);
    const railMat = new THREE.MeshStandardMaterial({
      color: '#164e63',
      emissive: '#06b6d4',
      emissiveIntensity: 0.65,
    });
    const railCoords: [number, number][] = [
      [-1.15, -1.1],
      [1.15, -1.1],
      [-1.15, 1.1],
      [1.15, 1.1],
    ];
    for (const [rx, rz] of railCoords) {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(rx, towerHeight / 2, rz);
      scene.add(rail);
    }

    // Top crown frame
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.22, 7.4),
      new THREE.MeshStandardMaterial({
        color: '#09151a',
        metalness: 0.8,
        roughness: 0.25,
      })
    );
    crown.position.y = towerHeight;
    scene.add(crown);

    const crownGlow = new THREE.Mesh(
      new THREE.BoxGeometry(9.7, 0.06, 7.5),
      new THREE.MeshBasicMaterial({ color: '#10b981' })
    );
    crownGlow.position.y = towerHeight + 0.12;
    scene.add(crownGlow);

    // Build interactive slot platforms & car containers
    interface SlotVisual {
      slotId: string;
      platformMesh: THREE.Mesh;
      beaconMesh: THREE.Mesh;
      ringMesh: THREE.Mesh;
      carGroup: THREE.Group;
      currentCarKey: string | null;
    }

    const slotVisuals = new Map<string, SlotVisual>();
    const clickableMeshes: THREE.Mesh[] = [];

    const platformGeo = new THREE.BoxGeometry(2.3, 0.14, 1.85);
    const beaconGeo = new THREE.BoxGeometry(2.34, 0.06, 0.14);
    const ringGeo = new THREE.RingGeometry(1.05, 1.22, 4);
    ringGeo.rotateX(-Math.PI / 2);
    ringGeo.rotateY(Math.PI / 4);

    for (const slot of slotsRef.current) {
      const x = getWingX(slot.wing);
      const y = slot.level * LEVEL_HEIGHT;
      const z = getBayZ(slot.bay);

      const platformMat = new THREE.MeshStandardMaterial({
        color: '#0d1f24',
        metalness: 0.65,
        roughness: 0.35,
      });
      const platformMesh = new THREE.Mesh(platformGeo, platformMat);
      platformMesh.position.set(x, y, z);
      platformMesh.userData = { slotId: slot.id };
      platformMesh.receiveShadow = true;
      scene.add(platformMesh);
      clickableMeshes.push(platformMesh);

      const beaconMat = new THREE.MeshBasicMaterial({ color: '#10b981' });
      const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
      beaconMesh.position.set(x, y + 0.06, z + (slot.wing === 'A' ? 0.85 : -0.85));
      scene.add(beaconMesh);

      const ringMat = new THREE.MeshBasicMaterial({
        color: '#34d399',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(x, y + 0.09, z);
      scene.add(ringMesh);

      const carGroup = new THREE.Group();
      carGroup.position.set(x, y + 0.07, z);
      if (slot.wing === 'B') {
        carGroup.rotation.y = Math.PI;
      }
      scene.add(carGroup);

      slotVisuals.set(slot.id, {
        slotId: slot.id,
        platformMesh,
        beaconMesh,
        ringMesh,
        carGroup,
        currentCarKey: null,
      });
    }

    // Central Robotic Lift Platform
    const liftGroup = new THREE.Group();
    const liftPad = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.18, 1.9),
      new THREE.MeshStandardMaterial({
        color: '#0f2933',
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    liftGroup.add(liftPad);

    const liftEdge = new THREE.Mesh(
      new THREE.BoxGeometry(2.16, 0.06, 1.96),
      new THREE.MeshBasicMaterial({ color: '#22d3ee' })
    );
    liftEdge.position.y = 0.08;
    liftGroup.add(liftEdge);

    // Shuttle arm & active transfer car
    const shuttleCarContainer = new THREE.Group();
    shuttleCarContainer.position.y = 0.1;
    liftGroup.add(shuttleCarContainer);

    let activeTransferCarKey: string | null = null;
    scene.add(liftGroup);

    // Raycasting for slot clicks & hover
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (variant === 'hero') return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(clickableMeshes, false);
      if (intersects.length > 0) {
        const hitId = intersects[0].object.userData.slotId as string;
        setHoveredSlotId(hitId);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        setHoveredSlotId(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (variant === 'hero') return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // user was dragging orbit

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const intersects = raycaster.intersectObjects(clickableMeshes, false);
      if (intersects.length > 0) {
        const hitId = intersects[0].object.userData.slotId as string;
        const found = slotsRef.current.find((s) => s.id === hitId);
        if (found && onSelectSlotRef.current) {
          onSelectSlotRef.current(found);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation loop
    let animFrameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const currentSlots = slotsRef.current;
      const currentSelectedId = selectedSlotIdRef.current;
      const currentSelectedLevel = selectedLevelRef.current;
      const transfer = activeTransferRef.current;

      // Sync slot visuals
      for (const slot of currentSlots) {
        const vis = slotVisuals.get(slot.id);
        if (!vis) continue;

        const beaconMat = vis.beaconMesh.material as THREE.MeshBasicMaterial;
        const platMat = vis.platformMesh.material as THREE.MeshStandardMaterial;
        const ringMat = vis.ringMesh.material as THREE.MeshBasicMaterial;

        const isSelected = slot.id === currentSelectedId;
        const isLevelActive = slot.level === currentSelectedLevel;

        if (slot.status === 'available') {
          beaconMat.color.set('#10b981');
          platMat.emissive.set('#059669');
          platMat.emissiveIntensity = isSelected ? 0.55 : isLevelActive ? 0.22 : 0.08;
        } else if (slot.status === 'occupied') {
          beaconMat.color.set('#ef4444');
          platMat.emissive.set('#b91c1c');
          platMat.emissiveIntensity = isSelected ? 0.55 : 0.14;
        } else {
          beaconMat.color.set('#22d3ee');
          platMat.emissive.set('#06b6d4');
          platMat.emissiveIntensity = 0.55 + Math.sin(elapsed * 8) * 0.25;
        }

        if (isSelected) {
          ringMat.opacity = 0.65 + Math.sin(elapsed * 5) * 0.3;
          ringMat.color.set(slot.status === 'occupied' ? '#fb7185' : '#34d399');
        } else {
          ringMat.opacity = 0;
        }

        // Sync car mesh inside slot
        const desiredKey = slot.vehicle ? `${slot.vehicle.plate}-${slot.vehicle.color}` : null;
        if (desiredKey !== vis.currentCarKey) {
          while (vis.carGroup.children.length > 0) {
            vis.carGroup.remove(vis.carGroup.children[0]);
          }
          if (slot.vehicle) {
            vis.carGroup.add(createCarMesh(slot.vehicle.color));
          }
          vis.currentCarKey = desiredKey;
        }
      }

      // Update lift edge color on Emergency Stop
      const liftEdgeMat = liftEdge.material as THREE.MeshBasicMaterial;
      if (emergencyStopRef.current) {
        liftEdgeMat.color.set('#f43f5e');
        railMat.emissive.set('#ef4444');
        railMat.emissiveIntensity = 0.6 + Math.sin(elapsed * 10) * 0.4;
      } else {
        liftEdgeMat.color.set('#22d3ee');
        railMat.emissive.set('#06b6d4');
        railMat.emissiveIntensity = 0.65;
      }

      // Animate robotic lift & transferring vehicle
      if (emergencyStopRef.current) {
        // Freeze lift in place during emergency stop
      } else if (transfer) {
        const key = `${transfer.plate}-${transfer.vehicleColor}`;
        if (activeTransferCarKey !== key) {
          while (shuttleCarContainer.children.length > 0) {
            shuttleCarContainer.remove(shuttleCarContainer.children[0]);
          }
          shuttleCarContainer.add(createCarMesh(transfer.vehicleColor));
          activeTransferCarKey = key;
        }

        const targetY = transfer.targetLevel * LEVEL_HEIGHT;
        const targetX = getWingX(transfer.targetWing);
        const targetZ = getBayZ(transfer.targetBay);

        if (transfer.mode === 'park') {
          if (transfer.phase === 'entering') {
            liftGroup.position.y = THREE.MathUtils.lerp(liftGroup.position.y, 0.1, 0.12);
            liftGroup.position.z = THREE.MathUtils.lerp(liftGroup.position.z, 0, 0.12);
            shuttleCarContainer.position.x = 0;
            shuttleCarContainer.position.z = THREE.MathUtils.lerp(
              shuttleCarContainer.position.z,
              0,
              0.09
            );
            if (shuttleCarContainer.position.z < 0.05) {
              shuttleCarContainer.position.z = 3.8;
            }
          } else if (transfer.phase === 'lifting') {
            shuttleCarContainer.position.set(0, 0.1, 0);
            liftGroup.position.y = THREE.MathUtils.lerp(liftGroup.position.y, targetY, 0.09);
            liftGroup.position.z = THREE.MathUtils.lerp(liftGroup.position.z, targetZ, 0.09);
          } else if (transfer.phase === 'docking') {
            liftGroup.position.y = THREE.MathUtils.lerp(liftGroup.position.y, targetY, 0.15);
            liftGroup.position.z = THREE.MathUtils.lerp(liftGroup.position.z, targetZ, 0.15);
            shuttleCarContainer.position.x = THREE.MathUtils.lerp(
              shuttleCarContainer.position.x,
              targetX,
              0.12
            );
          }
        } else {
          // Retrieve mode
          if (transfer.phase === 'fetching') {
            shuttleCarContainer.visible = false;
            liftGroup.position.y = THREE.MathUtils.lerp(liftGroup.position.y, targetY, 0.1);
            liftGroup.position.z = THREE.MathUtils.lerp(liftGroup.position.z, targetZ, 0.1);
            shuttleCarContainer.position.set(targetX, 0.1, 0);
          } else if (transfer.phase === 'extracting') {
            shuttleCarContainer.visible = true;
            shuttleCarContainer.position.x = THREE.MathUtils.lerp(
              shuttleCarContainer.position.x,
              0,
              0.12
            );
          } else if (transfer.phase === 'descending') {
            shuttleCarContainer.visible = true;
            shuttleCarContainer.position.x = THREE.MathUtils.lerp(
              shuttleCarContainer.position.x,
              0,
              0.2
            );
            liftGroup.position.y = THREE.MathUtils.lerp(liftGroup.position.y, 0.1, 0.09);
            liftGroup.position.z = THREE.MathUtils.lerp(liftGroup.position.z, 0, 0.09);
          } else if (transfer.phase === 'exiting') {
            shuttleCarContainer.visible = true;
            liftGroup.position.y = THREE.MathUtils.lerp(liftGroup.position.y, 0.1, 0.2);
            shuttleCarContainer.position.z = THREE.MathUtils.lerp(
              shuttleCarContainer.position.z,
              -4.8,
              0.08
            );
          }
        }
      } else {
        // Idle hover animation for hero or ready state
        if (activeTransferCarKey !== null) {
          while (shuttleCarContainer.children.length > 0) {
            shuttleCarContainer.remove(shuttleCarContainer.children[0]);
          }
          activeTransferCarKey = null;
          shuttleCarContainer.visible = true;
          shuttleCarContainer.position.set(0, 0.1, 0);
        }

        const idleY =
          variant === 'hero'
            ? (Math.sin(elapsed * 0.7) * 0.5 + 0.5) * (TOTAL_LEVELS - 1) * LEVEL_HEIGHT +
              LEVEL_HEIGHT
            : currentSelectedLevel * LEVEL_HEIGHT;

        liftGroup.position.y = THREE.MathUtils.lerp(liftGroup.position.y, idleY, 0.05);
        liftGroup.position.z = THREE.MathUtils.lerp(liftGroup.position.z, 0, 0.06);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant]);

  return (
    <div className={`relative w-full h-full overflow-hidden rounded-2xl ${className}`}>
      <div
        ref={containerRef}
        className="w-full h-full min-h-[360px]"
        aria-label="Interactive 3D Automated Parking Tower Visualization"
      />

      {/* Legend & Camera Presets Overlay for Interactive Mode */}
      {variant === 'interactive' && (
        <>
          <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-emerald-500/30 px-3 py-1 text-xs font-medium text-emerald-300 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-rose-500/30 px-3 py-1 text-xs font-medium text-rose-300 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
              Occupied
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/80 border border-cyan-500/30 px-3 py-1 text-xs font-medium text-cyan-300 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
              Robotic Lift
            </span>
          </div>

          <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-xl bg-slate-950/80 p-1 border border-emerald-500/20 backdrop-blur-md">
            {(['iso', 'front', 'top'] as const).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCameraPreset(preset)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium uppercase tracking-wider transition ${
                  cameraPreset === preset
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3">
            <div className="rounded-xl bg-slate-950/85 border border-emerald-500/20 px-3.5 py-2 text-xs text-slate-300 backdrop-blur-md">
              {emergencyStop ? (
                <span className="flex items-center gap-2 text-rose-400 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                  EMERGENCY STOP ACTIVE — Robotic actuators locked
                </span>
              ) : activeTransfer ? (
                <span className="flex items-center gap-2 text-cyan-300 font-medium">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                  {activeTransfer.phase === 'entering'
                    ? `Load Sensor Weighing ${activeTransfer.plate}: ${activeTransfer.weightKg} kg`
                    : `Robotic Lift: ${activeTransfer.mode === 'park' ? 'Storing' : 'Retrieving'} ${activeTransfer.plate} (${activeTransfer.weightKg} kg • ${activeTransfer.phase.toUpperCase()})`}
                </span>
              ) : hoveredSlot ? (
                <span>
                  <strong className="font-mono-tech text-emerald-300">{hoveredSlot.id}</strong> • Limit{' '}
                  <strong className="font-mono-tech text-cyan-300">{hoveredSlot.maxWeightKg} kg</strong>
                  {hoveredSlot.vehicle
                    ? ` • ${hoveredSlot.vehicle.brand} ${hoveredSlot.vehicle.model} (${hoveredSlot.vehicle.weightKg} kg)`
                    : ' • Available — Click to select'}
                </span>
              ) : (
                <span>Drag to orbit • Scroll to zoom • Click any slot platform to inspect or select</span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
