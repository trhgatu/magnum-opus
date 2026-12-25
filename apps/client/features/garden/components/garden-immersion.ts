import {
  useEffectEvent,
  useEffect,
  useRef,
  useState,
  type RefObject,
  type KeyboardEvent,
} from "react";

// Presentation only. Keep the stage mounted so camera, tour and WebGL
// resources survive both native fullscreen and the viewport fallback.
export function useGardenImmersion(
  stage: RefObject<HTMLDivElement | null>,
  canvas: RefObject<HTMLCanvasElement | null>,
) {
  const [active, setActive] = useState(false);
  const pending = useRef(false);
  const previous = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const sync = () => {
      if (document.fullscreenElement !== node) {
        setActive(false);
        previous.current?.focus({ preventScroll: true });
        previous.current = null;
      }
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [stage]);

  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    canvas.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = overflow;
    };
  }, [active, canvas]);

  async function toggle() {
    const node = stage.current;
    if (!node || pending.current) return;
    if (active) {
      if (document.fullscreenElement === node) {
        await document.exitFullscreen().catch(() => {});
      } else {
        setActive(false);
        previous.current?.focus({ preventScroll: true });
        previous.current = null;
      }
      return;
    }
    previous.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    pending.current = true;
    try {
      if (document.fullscreenEnabled) await node.requestFullscreen();
    } catch {
      // Embedded browsers may deny fullscreen even during a user gesture.
    } finally {
      pending.current = false;
    }
    if (node.isConnected) setActive(true);
  }

  const toggleFromShortcut = useEffectEvent(toggle);

  useEffect(() => {
    function onShortcut(event: globalThis.KeyboardEvent) {
      if (
        event.key.toLowerCase() !== "f" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (document.fullscreenElement &&
          document.fullscreenElement !== stage.current) ||
        document.querySelector(
          'dialog[open], [role="dialog"][aria-modal="true"]',
        ) ||
        (event.target instanceof HTMLElement &&
          (event.target.isContentEditable ||
            event.target.closest(
              'input, textarea, select, [role="textbox"], [role="combobox"], [role="searchbox"], [role="menu"]',
            )))
      )
        return;
      event.preventDefault();
      if (!event.repeat) void toggleFromShortcut();
    }
    document.addEventListener("keydown", onShortcut);
    return () => document.removeEventListener("keydown", onShortcut);
  }, [stage]);

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (active && event.key === "Tab") {
      event.preventDefault();
      const exit = stage.current?.querySelector<HTMLButtonElement>(
        "[data-immersive-toggle]",
      );
      (event.target === canvas.current ? exit : canvas.current)?.focus();
      return;
    }
    if (event.key === "Escape" && active) {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) void toggle();
    }
  }
  return { active, toggle, keyDown };
}
