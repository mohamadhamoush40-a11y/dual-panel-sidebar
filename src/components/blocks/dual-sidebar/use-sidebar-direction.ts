import { useEffect, useState } from "react";

/** Observe inherited document direction without changing SSR markup. */
export function useSidebarDirection() {
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");
  useEffect(() => {
    const update = () => setDirection(getComputedStyle(document.body).direction === "rtl" ? "rtl" : "ltr");
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["dir", "class", "style"] });
    observer.observe(document.body, { attributes: true, attributeFilter: ["dir", "class", "style"] });
    return () => observer.disconnect();
  }, []);
  return direction;
}