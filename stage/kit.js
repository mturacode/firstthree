import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
const mats = new Map(); /** One clay material per colour. */
export const clay = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.66, ...o })); return mats.get(k); };
export const gloss = (c) => clay(c, { roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2, sheen: 0 }), metal = (c) => clay(c, { metalness: 0.9, roughness: 0.28, sheen: 0 }), glow = (c, i = 1) => clay(c, { emissive: c, emissiveIntensity: i, sheen: 0 });
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.position.set(x, y, z); return o; };
export const box = (w, h, d, m, x, y, z, r = 0.02) => mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z);
export const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 36, 26), m, x, y, z); o.scale.set(sx, sy, sz); return o; };
export const lathe = (p, m, x, y, z) => mesh(new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 56), m, x, y, z);
/** A round body through soft points. */
export const turned = (p, m, x, y, z) => lathe(new THREE.SplineCurve(p.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(48).map((q) => [Math.max(0, q.x), q.y]), m, x, y, z);
export const rod = (r, h, m, x, y, z, r2 = r) => mesh(new THREE.CylinderGeometry(r2, r, h, 40), m, x, y, z), tube = (pts, r, m, n = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, 12), m), ring = (r, t, m, x, y, z) => mesh(new THREE.TorusGeometry(r, t, 16, 48), m, x, y, z);
export const cap = (r, l, m) => mesh(new THREE.CapsuleGeometry(r, l, 10, 22), m);
export const group = (...a) => { const g = new THREE.Group(); if (a.length) g.add(...a); return g; }, at = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); return o; }, turn = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; }, size = (o, s) => { o.scale.setScalar(s); return o; };
export const print = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
export const sheet = (w, h, tex, x, y, z, lit = false) => { const m = mesh(new THREE.PlaneGeometry(w, h), lit ? new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), x, y, z); m.castShadow = false; return m; };
const up = V(0, 1, 0), d = V(); /** Lays a capsule between two points. */
export const between = (o, a, b) => { d.subVectors(b, a); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(up, d.normalize()); };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
