import * as THREE from "three";
import { shaderMaterial } from "@react-three/drei";
import { extend } from "@react-three/fiber";

export const AuroraMaterial =
  shaderMaterial(
    {
      uTime: 0,
    },

    // Vertex Shader
    `
      varying vec2 vUv;

      void main() {
        vUv = uv;

        gl_Position =
          projectionMatrix *
          modelViewMatrix *
          vec4(position, 1.0);
      }
    `,

    // Fragment Shader
    `
      uniform float uTime;

      varying vec2 vUv;

      float random(vec2 st) {
        return fract(
          sin(dot(st.xy,
          vec2(12.9898,78.233)))
          * 43758.5453123
        );
      }

      void main() {

        vec2 uv = vUv;

        float wave =
          sin(uv.y * 8.0 + uTime * 0.5) * 0.1;

        uv.x += wave;

        vec3 color1 =
          vec3(0.6, 0.2, 1.0);

        vec3 color2 =
          vec3(0.1, 0.6, 1.0);

        vec3 color =
          mix(color1, color2, uv.y);

        float glow =
          smoothstep(0.2, 1.0,
          sin(uv.y * 10.0 + uTime));

        color += glow * 0.15;

        gl_FragColor =
          vec4(color, 1.0);
      }
    `
  );

extend({ AuroraMaterial });