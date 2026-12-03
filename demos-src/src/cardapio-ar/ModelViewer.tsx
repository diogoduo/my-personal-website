import { useEffect, useRef, useState, type ReactNode } from "react";
import "@google/model-viewer";

interface ModelViewerProps {
  src: string;
  alt: string;
  /** girar sozinho e aceitar o dedo/mouse */
  interactive?: boolean;
  ar?: boolean;
  className?: string;
  /** botão de realidade aumentada (slot do model-viewer) */
  arButton?: ReactNode;
  onArSupport?: (supported: boolean) => void;
}

// Envolve o <model-viewer> do Google. O AR usa a câmera do celular:
// WebXR / Scene Viewer no Android e Quick Look no iPhone.
export default function ModelViewer({
  src,
  alt,
  interactive = false,
  ar = false,
  className = "",
  arButton,
  onArSupport,
}: ModelViewerProps) {
  const ref = useRef<HTMLElement & { canActivateAR?: boolean }>(null);
  const [loaded, setLoaded] = useState(false);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onLoad = () => {
      setLoaded(true);
      onArSupport?.(Boolean(el.canActivateAR));
    };
    el.addEventListener("load", onLoad);
    return () => el.removeEventListener("load", onLoad);
  }, [onArSupport]);

  const flags: Record<string, string> = {};
  if (interactive) {
    flags["camera-controls"] = "";
    flags["disable-pan"] = "";
    // No celular o dedo na vertical ainda rola a página
    flags["touch-action"] = "pan-y";
  }
  if (!reduce) flags["auto-rotate"] = "";
  if (ar) {
    flags.ar = "";
    flags["ar-modes"] = "webxr scene-viewer quick-look";
    flags["ar-scale"] = "fixed";
  }

  return (
    <div className={`relative ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="size-8 animate-spin rounded-full border-2 border-current/20 border-t-current/70" />
        </div>
      )}
      <model-viewer
        ref={ref}
        src={src}
        alt={alt}
        loading="lazy"
        shadow-intensity="1"
        shadow-softness="0.8"
        exposure="1.05"
        environment-image="neutral"
        camera-orbit="30deg 62deg auto"
        // Só por cima do prato: a câmera gira em volta (360°) e sobe e
        // desce de 0° (vista de cima) a 80° (quase de lado), nunca por baixo
        min-camera-orbit="auto 0deg auto"
        max-camera-orbit="auto 80deg auto"
        interaction-prompt="none"
        rotation-per-second="18deg"
        auto-rotate-delay="0"
        style={{ width: "100%", height: "100%", background: "transparent", ["--poster-color" as string]: "transparent" }}
        {...flags}
      >
        {arButton}
      </model-viewer>
    </div>
  );
}
