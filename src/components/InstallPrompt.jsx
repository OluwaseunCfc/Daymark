import { useEffect, useState } from "react";

function InstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isStandalone) return;

    const dismissed = localStorage.getItem("daymark-install-dismissed");

    if (dismissed === "true") return;

    const ios =
      /iphone|ipad|ipod/i.test(window.navigator.userAgent) ||
      (window.navigator.platform === "MacIntel" &&
        window.navigator.maxTouchPoints > 1);

    setIsIOS(ios);

    function handleInstallAvailable(event) {
      event.preventDefault();
      setInstallPrompt(event);
      setShowPrompt(true);
    }

    function handleInstalled() {
      setShowPrompt(false);
      setInstallPrompt(null);
      localStorage.setItem("daymark-install-dismissed", "true");
    }

    window.addEventListener("beforeinstallprompt", handleInstallAvailable);

    window.addEventListener("appinstalled", handleInstalled);

    // iOS does not support beforeinstallprompt.
    if (ios) {
      const timer = setTimeout(() => {
        setShowPrompt(true);
      }, 1500);

      return () => {
        clearTimeout(timer);
        window.removeEventListener(
          "beforeinstallprompt",
          handleInstallAvailable,
        );
        window.removeEventListener("appinstalled", handleInstalled);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallAvailable);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  function dismissPrompt() {
    setShowPrompt(false);
    localStorage.setItem("daymark-install-dismissed", "true");
  }

  async function installApp() {
    if (!installPrompt) return;

    await installPrompt.prompt();

    const choice = await installPrompt.userChoice;

    if (choice.outcome === "accepted") {
      setShowPrompt(false);
    }

    setInstallPrompt(null);
  }

  if (!showPrompt) return null;

  return (
    <div className="install-prompt-overlay">
      <div className="install-prompt-card">
        <button
          className="install-prompt-close"
          onClick={dismissPrompt}
          aria-label="Close installation popup"
        >
          <i className="bi bi-x-lg"></i>
        </button>

        <div className="install-prompt-icon">
          <i className="bi bi-check2"></i>
        </div>

        <span className="install-prompt-label">
          YOUR PRODUCTIVITY COMPANION
        </span>

        <h2>Install Daymark</h2>

        <p>
          Keep your tasks organised and your goals within reach. Install Daymark
          for a faster, app-like experience.
        </p>

        {isIOS ? (
          <div className="ios-install-instructions">
            <p>To install Daymark on your iPhone or iPad:</p>

            <div>
              <i className="bi bi-box-arrow-up"></i>
              Tap the <strong>Share</strong> button in Safari.
            </div>

            <div>
              <i className="bi bi-plus-square"></i>
              Select <strong>Add to Home Screen</strong>.
            </div>

            <div>
              <i className="bi bi-check-circle"></i>
              Tap <strong>Add</strong> to finish.
            </div>
          </div>
        ) : (
          <button className="install-prompt-button" onClick={installApp}>
            <i className="bi bi-download"></i>
            Install App
          </button>
        )}

        <button className="install-prompt-later" onClick={dismissPrompt}>
          Maybe Later
        </button>
      </div>
    </div>
  );
}

export default InstallPrompt;
