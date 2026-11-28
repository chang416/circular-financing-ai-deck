import * as THREE from 'three';
import { CameraPose } from '../engine/CameraRig';
import { WorldMood } from '../engine/Renderer';
import { AudioEngine } from '../engine/AudioEngine';
import { CameraRig } from '../engine/CameraRig';

export interface SpatialAnchor {
  id: string;
  label: string;
  sub?: string;
  color?: string;
  object: THREE.Object3D;
  offset?: [number, number, number];
  /** 若為 false 則隱藏該標註（避免同時顯示 8 個重疊標籤） */
  active?: boolean;
}

export interface SceneServices {
  audio: AudioEngine;
  cameraRig: CameraRig;
  transitionWorld: (mood: WorldMood, duration?: number) => void;
}

export interface SceneModule {
  id: number;
  group: THREE.Group;
  cameraPose: CameraPose;
  mood: WorldMood;
  spatialAnchors?: SpatialAnchor[];
  enter: (services: SceneServices) => void;
  exit: () => void;
  update: (elapsed: number, delta: number) => void;
  handleAction?: (action: string, payload?: unknown, services?: SceneServices) => void;
}
