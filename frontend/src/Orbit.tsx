import { useEffect, useRef } from "react";

export default function Orbit() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let closed = false,
      cleanup = () => {};
    async function draw() {
      const T = await import("three");
      if (closed) return;
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(420, 210, false);
      const scene = new T.Scene(),
        camera = new T.OrthographicCamera(-3, 3, 1.5, -1.5, 0.1, 20);
      camera.position.z = 6;
      const group = new T.Group();
      scene.add(group);
      const geometry = new T.TorusGeometry(1, 0.012, 6, 128);
      const rings = Array.from({ length: 64 }, (_, i) => {
        const t = i / 63;
        const color = new T.Color("#194bc6").lerp(
          new T.Color("#f18d64"),
          t * t,
        );
        const ring = new T.Mesh(geometry, new T.MeshBasicMaterial({ color }));
        ring.position.x = (t - 0.5) * 3;
        ring.rotation.set(t * 2, 0.65 + t * 2, t);
        ring.scale.setScalar(0.86 + 0.24 * Math.cos(t * 6.28));
        group.add(ring);
        return ring;
      });
      let frame = 0,
        last = 0,
        visible = false;
      function paint(now: number) {
        if (now - last > 32 || !last || media.matches) {
          group.rotation.x = media.matches
            ? 0.45
            : Math.sin(now * 0.00045) * 0.58;
          group.rotation.z = -0.16;
          renderer.render(scene, camera);
          last = now;
        }
        if (!media.matches) frame = requestAnimationFrame(paint);
      }
      function sync() {
        cancelAnimationFrame(frame);
        if (visible && !document.hidden) paint(performance.now());
      }
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(host);
      host.append(renderer.domElement);
      document.addEventListener("visibilitychange", sync);
      media.addEventListener("change", sync);
      cleanup = () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", sync);
        media.removeEventListener("change", sync);
        cancelAnimationFrame(frame);
        geometry.dispose();
        rings.forEach((r) => r.material.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    }
    draw().catch(() => {
      /* CSS artwork remains when WebGL is unavailable */
    });
    return () => {
      closed = true;
      cleanup();
    };
  }, []);
  return <div className="orbit" ref={ref} aria-hidden="true" />;
}
