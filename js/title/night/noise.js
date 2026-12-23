// NIGHT TITLE: soft noise from one small picture instead of a sum done for every pixel (much quicker on slow computers).
// Same use as noiseGLSL in titleArt.js: vn(vec2) -> 0..1. Put ...noiseU in the shader's uniforms.
import * as THREE from 'three';
import { mulberry32 } from '../../core.js';
const N = 256, rnd = mulberry32(77), data = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) data[i] = Math.floor(rnd() * 256);
function picture() { const t = new THREE.DataTexture(data, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export const makeNoiseU = () => ({ noiseT: { value: picture() } });
export const fastNoiseGLSL = `uniform sampler2D noiseT;float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture2D(noiseT,(i+f+.5)/${N}.).r;}`;
