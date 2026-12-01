"use client";

import { memo, useEffect, useRef, type RefObject } from "react";
import { Color, MathUtils, Mesh, PerspectiveCamera, Quaternion, Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, WebGLRenderer } from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const vertexShader = `
varying vec3 surface;
varying vec3 smoothNormal;
varying float ridgeValue;
uniform float progress;
uniform float bass;
uniform float phase;
uniform vec3 cursorDirection;
uniform float cursorPressure;
uniform float cursorPulse;
uniform float cursorPhase;

float ridges(vec3 n, float fold) {
  return sin(n.y * 21.0 + sin(n.x * 4.0 + phase * .5) * (1.0 + fold * 5.0)
             + sin(n.z * 3.5 - phase * .6) * fold * 5.0);
}

vec3 displaced(vec3 n, float fold) {
  float wave = sin(n.x * 6.0 + n.y * 5.0 + n.z * 3.0 + phase);
  float cursorDisplacement = 0.0;
  if (cursorPressure > .002) {
    float distanceToCursor = 1.0 - clamp(dot(n, cursorDirection), -1.0, 1.0);
    float imprint = exp(-distanceToCursor * 4.0);
    float ripple = sin(distanceToCursor * 24.0 - cursorPhase) * cursorPulse * .056;
    cursorDisplacement = imprint * (cursorPressure * .125 + ripple);
  }
  return n * (1.0 + ridges(n, fold) * (.037 + fold * .14) + wave * (fold * .36 + bass * .075) + cursorDisplacement);
}

void main() {
  vec3 n = normalize(position);
  float fold = sin(progress * 3.14159) * .27;
  vec3 point = displaced(n, fold);
  vec3 axis = abs(n.y) < .94 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tangent = normalize(cross(axis, n));
  vec3 bitangent = cross(n, tangent);
  vec3 du = displaced(normalize(n + tangent * .015), fold) - displaced(normalize(n - tangent * .015), fold);
  vec3 dv = displaced(normalize(n + bitangent * .015), fold) - displaced(normalize(n - bitangent * .015), fold);
  vec4 view = modelViewMatrix * vec4(point, 1.0);
  ridgeValue = ridges(n, fold);
  smoothNormal = normalize(normalMatrix * cross(du, dv));
  surface = view.xyz;
  gl_Position = projectionMatrix * view;
}
`;

const fragmentShader = `
varying vec3 surface;
varying vec3 smoothNormal;
varying float ridgeValue;
uniform vec3 tint;
uniform float treble;
uniform vec2 cursorLight;
uniform float cursorPressure;

void main() {
  vec3 normal = normalize(smoothNormal);
  vec3 eye = normalize(-surface);
  vec3 key = normalize(vec3(-.55, .72, .58) + vec3(cursorLight * .53, 0.0));
  vec3 edge = normalize(vec3(.63, .22, -.52));
  float light = max(dot(normal, key), 0.0);
  float rim = pow(1.0 - max(dot(normal, eye), 0.0), 2.8);
  float sheen = pow(max(dot(normal, normalize(eye + key)), 0.0), 23.0);
  float crest = smoothstep(.9, 1.0, ridgeValue);
  float edgeLight = max(dot(normal, edge), 0.0);
  vec3 color = tint * (.025 + light * .14 + edgeLight * .17 + rim * .31 + crest * .06);
  color += vec3(1.0, .29, .34) * sheen * (.29 + treble * .52 + cursorPressure * .31);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;

interface SceneProps {
  analyser: RefObject<AnalyserNode | null>;
  playing: boolean;
  screen: string;
  tone: string;
  enabled: boolean;
}

function VisualStage(props: SceneProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef(props);
  const refresh = useRef<() => void>(() => {});

  useEffect(() => {
    settings.current = props;
    refresh.current();
  }, [props]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const target = element;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas: target, alpha: true, antialias: false, powerPreference: "low-power" });
    } catch {
      return;
    }

    const scene = new Scene();
    const camera = new PerspectiveCamera(35, 1, .1, 20);
    const mobile = window.matchMedia("(max-width: 700px)");
    const gl = renderer.getContext();
    const rendererInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const software = rendererInfo && /swiftshader|llvmpipe/i.test(gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL));
    const lowDetail = mobile.matches || software;
    const geometry = new SphereGeometry(1, lowDetail ? 76 : 112, lowDetail ? 50 : 76);
    const material = new ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms: {
        progress: { value: 0 }, bass: { value: 0 }, phase: { value: 0 },
        tint: { value: new Color(settings.current.tone) }, treble: { value: 0 },
        cursorDirection: { value: new Vector3(0, 0, 1) }, cursorLight: { value: new Vector2() },
        cursorPressure: { value: 0 }, cursorPulse: { value: 0 }, cursorPhase: { value: 0 },
      },
    });
    const orb = new Mesh(geometry, material);
    scene.add(orb);
    const bins = new Uint8Array(512);
    const tint = new Color();
    let scroll = 0;
    let frame = 0;
    let last = 0;
    let currentScroll = 0;
    let hidden = document.hidden;
    let contextLost = false;
    let lenis: Lenis | undefined;
    let tone = "";
    let reportedAt = 0;
    const pointerTarget = new Vector2();
    const cursor = new Vector2();
    const projection = new Vector3();
    const localCursor = new Vector3();
    const inverseRotation = new Quaternion();
    let cursorPresent = false;
    let cursorImpulse = 0;

    function invalidate() {
      if (!frame && !hidden && !contextLost) frame = requestAnimationFrame(draw);
    }

    function draw(time: number) {
      frame = 0;
      const { screen, playing, enabled, analyser, tone: nextTone } = settings.current;
      if (playing && enabled && mobile.matches && time - last < 28) {
        invalidate();
        return;
      }
      last = time;
      const destination = enabled && screen === "library" ? scroll : screen === "player" ? .55 : .12;
      currentScroll = enabled ? currentScroll + (destination - currentScroll) * .18 : .15;
      if (Math.abs(destination - currentScroll) < .001 && enabled) currentScroll = destination;
      material.uniforms.progress.value = currentScroll;
      if (nextTone !== tone) {
        tone = nextTone;
        tint.set(tone);
      }
      const color = material.uniforms.tint.value as Color;
      if (enabled) color.lerp(tint, .16); else color.copy(tint);

      let bass = 0;
      let high = 0;
      if (playing && enabled && analyser.current) {
        const meter = analyser.current;
        meter.getByteFrequencyData(bins);
        const hzPerBin = meter.context.sampleRate / meter.fftSize;
        const bassEnd = Math.max(2, Math.floor(180 / hzPerBin));
        for (let index = 1; index <= bassEnd; index++) bass += bins[index] / (255 * bassEnd);
        for (let index = 8; index < 28; index++) high += bins[index] / (255 * 20);
      }
      const bassValue = material.uniforms.bass;
      const treble = material.uniforms.treble;
      bassValue.value = enabled ? bassValue.value + (bass - bassValue.value) * .24 : 0;
      treble.value = enabled ? treble.value + (high - treble.value) * .2 : 0;
      material.uniforms.phase.value = enabled ? currentScroll * 6 + bassValue.value * .85 : .7;
      const player = screen === "player";
      const wide = !mobile.matches;
      const x = wide ? (player ? -1.05 : 1.24 + (screen === "library" ? currentScroll * .65 : 0)) : 0;
      const y = wide ? (player ? .12 : .03) : player ? .76 : -.54;
      orb.scale.setScalar((wide ? .66 : .53) * (screen === "library" ? 1 - currentScroll * .23 : 1));
      if (enabled) {
        orb.position.x += (x - orb.position.x) * .17;
        orb.position.y += (y - orb.position.y) * .17;
      } else orb.position.set(x, y, 0);
      if (enabled) cursor.lerp(pointerTarget, .24);
      else cursor.set(0, 0);
      orb.rotation.set(.2 + currentScroll * .35 + cursor.y * .27, -.35 + currentScroll * 1.6 + cursor.x * .39, -.16);
      camera.position.set(.26 * Math.sin(currentScroll * 3), .13, (wide ? 6.0 : 7.6) - .38 * Math.sin(currentScroll * Math.PI));
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      projection.copy(orb.position).project(camera);
      const radius = orb.scale.x / Math.max(.1, camera.position.distanceTo(orb.position) * Math.tan(MathUtils.degToRad(camera.fov / 2)));
      const localX = (cursor.x - projection.x) * camera.aspect / radius;
      const localY = (cursor.y - projection.y) / radius;
      const targetPressure = enabled && cursorPresent ? 1 - MathUtils.smoothstep(Math.hypot(localX, localY), .62, 1.85) : 0;
      const pressure = material.uniforms.cursorPressure;
      pressure.value = enabled ? MathUtils.lerp(pressure.value, targetPressure, .23) : 0;
      cursorImpulse = enabled ? cursorImpulse * .89 : 0;
      material.uniforms.cursorLight.value.copy(cursor);
      material.uniforms.cursorPulse.value = cursorImpulse * pressure.value;
      material.uniforms.cursorPhase.value = time * .012;
      if (pressure.value > .002) {
        localCursor.set(localX, localY, .9).normalize().applyQuaternion(camera.quaternion)
          .applyQuaternion(inverseRotation.copy(orb.quaternion).invert());
        material.uniforms.cursorDirection.value.copy(localCursor);
      }
      renderer.render(scene, camera);
      if (target.dataset.ready !== "true") target.dataset.ready = "true";
      const pointerLevel = pressure.value.toFixed(2);
      if (target.dataset.pointerLevel !== pointerLevel) target.dataset.pointerLevel = pointerLevel;
      if (time - reportedAt > 120 || (!playing && bassValue.value < .04)) {
        const level = bassValue.value.toFixed(2);
        const progress = currentScroll.toFixed(3);
        if (target.dataset.level !== level) target.dataset.level = level;
        if (target.dataset.progress !== progress) target.dataset.progress = progress;
        reportedAt = time;
      }
      if (enabled && (playing || Math.abs(destination - currentScroll) > .001 || bassValue.value > .003 ||
        treble.value > .003 || Math.abs(x - orb.position.x) > .005 || Math.abs(y - orb.position.y) > .005 ||
        cursor.distanceToSquared(pointerTarget) > .00002 || Math.abs(pressure.value - targetPressure) > .003 ||
        (cursorImpulse > .015 && pressure.value > .01) ||
        Math.abs(color.r - tint.r) + Math.abs(color.g - tint.g) + Math.abs(color.b - tint.b) > .005)) invalidate();
    }

    function resize() {
      const width = Math.max(1, target.clientWidth);
      const height = Math.max(1, target.clientHeight);
      const budget = software ? 260_000 : mobile.matches ? 440_000 : 850_000;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25, Math.sqrt(budget / (width * height))));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      invalidate();
    }

    function tick(seconds: number) {
      lenis?.raf(seconds * 1000);
    }

    function updateMotion() {
      if (!settings.current.enabled) {
        cursorPresent = false;
        pointerTarget.set(0, 0);
      }
      const smooth = settings.current.enabled && !mobile.matches && !hidden;
      if (smooth && !lenis) {
        lenis = new Lenis({ autoRaf: false, anchors: true, syncTouch: false });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
      } else if (!smooth && lenis) {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenis = undefined;
      }
      invalidate();
    }

    function visibility() {
      hidden = document.hidden;
      if (hidden) { cancelAnimationFrame(frame); frame = 0; }
      updateMotion();
    }

    function lost(event: Event) {
      event.preventDefault();
      contextLost = true;
      target.dataset.ready = "false";
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function restored() {
      contextLost = false;
      invalidate();
    }

    function pointer(event: PointerEvent) {
      if (!settings.current.enabled || event.pointerType !== "mouse") return;
      const x = event.clientX / window.innerWidth * 2 - 1;
      const y = 1 - event.clientY / window.innerHeight * 2;
      cursorImpulse = Math.max(cursorImpulse, Math.min(1, Math.hypot(x - pointerTarget.x, y - pointerTarget.y) * 2.5));
      pointerTarget.set(x, y);
      cursorPresent = true;
      invalidate();
    }

    function clearPointer() {
      cursorPresent = false;
      pointerTarget.set(0, 0);
      invalidate();
    }

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: (state) => { scroll = state.progress; if (settings.current.enabled) invalidate(); },
      onRefresh: (state) => { scroll = state.progress; invalidate(); },
    });
    const observer = new ResizeObserver(() => {
      resize();
      ScrollTrigger.refresh();
    });
    observer.observe(document.body);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", pointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", clearPointer);
    window.addEventListener("blur", clearPointer);
    document.addEventListener("visibilitychange", visibility);
    mobile.addEventListener("change", updateMotion);
    target.addEventListener("webglcontextlost", lost);
    target.addEventListener("webglcontextrestored", restored);
    refresh.current = updateMotion;
    resize();
    updateMotion();

    return () => {
      refresh.current = () => {};
      cancelAnimationFrame(frame);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      trigger.kill();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", pointer);
      document.documentElement.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("blur", clearPointer);
      document.removeEventListener("visibilitychange", visibility);
      mobile.removeEventListener("change", updateMotion);
      target.removeEventListener("webglcontextlost", lost);
      target.removeEventListener("webglcontextrestored", restored);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvas} data-visualizer aria-hidden="true" />;
}

export default memo(VisualStage);
