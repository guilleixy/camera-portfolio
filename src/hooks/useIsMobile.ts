import { useState, useEffect } from "react";

/** Keep in sync with the media queries in page.module.css. */
export const MOBILE_QUERY = "(max-width: 767.98px)";

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setIsMobile(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return isMobile;
}
