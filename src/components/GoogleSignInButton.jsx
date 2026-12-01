import { useEffect, useEffectEvent, useRef } from "react";
import { loadGoogleIdentity } from "../lib/googleIdentity.js";

// renderButton accepts a width from 200 to 400 px (Google Identity Services docs).
const MAX_BUTTON_WIDTH = 400;

// Google's own sign-in button. Google draws it inside an iframe, so CSS cannot restyle it.
function GoogleSignInButton({ clientId, onCredential, onLoadError }) {
  const containerRef = useRef(null);
  const handleCredential = useEffectEvent((response) => {
    onCredential(response.credential);
  });
  const handleLoadError = useEffectEvent(() => {
    onLoadError();
  });

  useEffect(() => {
    const container = containerRef.current;
    let cancelled = false;

    loadGoogleIdentity()
      .then((google) => {
        if (cancelled) {
          return;
        }
        google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => handleCredential(response),
        });
        google.accounts.id.renderButton(container, {
          theme: "outline",
          size: "large",
          shape: "rectangular",
          text: "signin_with",
          locale: "id",
          // As wide as the box allows, up to 400 px, the widest Google draws.
          // Phone sheet and desktop card give about 350 px; the tablet sheet gets the full 400.
          width: Math.min(MAX_BUTTON_WIDTH, container.clientWidth),
        });
      })
      .catch(() => {
        if (!cancelled) {
          handleLoadError();
        }
      });

    return () => {
      cancelled = true;
      // StrictMode runs this effect twice in dev; emptying the box prevents a second button.
      container.replaceChildren();
    };
  }, [clientId]);

  return <div ref={containerRef} className="flex min-h-11 justify-center" />;
}

export default GoogleSignInButton;
