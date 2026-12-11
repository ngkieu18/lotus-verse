import { useEffect, useRef } from "react";

const movementKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"]);

export function usePlayerControls(movementEnabled = true, interactionEnabled = true) {
  const keys = useRef(new Set<string>());
  const interactionPress = useRef(0);

  useEffect(() => {
    const pressedKeys = keys.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (movementKeys.has(event.code) && !movementEnabled) return;
      if (event.code === "KeyE") {
        if (interactionEnabled && !event.repeat) {
          event.preventDefault();
          interactionPress.current += 1;
        }
        return;
      }
      if (!movementKeys.has(event.code)) return;
      event.preventDefault();
      pressedKeys.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => pressedKeys.delete(event.code);
    const clear = () => pressedKeys.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
      pressedKeys.clear();
    };
  }, [interactionEnabled, movementEnabled]);

  useEffect(() => {
    if (!movementEnabled) keys.current.clear();
  }, [movementEnabled]);

  return { keys, interactionPress };
}
