import { useEffect, useRef } from "react";

// The detail panel below 1280 px, where there is no third column: a sheet from the bottom.
// Native <dialog> with showModal(), like MobileMenu: dark layer, Esc closes, focus stays inside.
function DetailSheet({ open, onClose, children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const dialog = dialogRef.current;
    // StrictMode runs this twice; showModal on an open dialog throws
    if (!dialog.open) {
      dialog.showModal();
    }
    return () => dialog.close();
  }, [open]);

  // Grown to 1280 px: the panel is on the page again, so the sheet goes away
  useEffect(() => {
    if (!open) {
      return;
    }
    const wide = window.matchMedia("(min-width: 80rem)");
    function handleChange(event) {
      if (event.matches) {
        onClose();
      }
    }
    wide.addEventListener("change", handleChange);
    return () => wide.removeEventListener("change", handleChange);
  }, [open, onClose]);

  // Esc or dialog.close(). Under StrictMode the cleanup's close() fires its event after the
  // dialog was opened again; a dialog that is open now did not really close, so that is ignored.
  function handleClose() {
    if (!dialogRef.current.open) {
      onClose();
    }
  }

  // A click on the dialog itself (not on the panel inside) landed on the dark layer
  function handleClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label="Detail sesi"
      onClose={handleClose}
      onClick={handleClick}
      className="mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-card p-0 text-body shadow-xl shadow-navy/16 backdrop:bg-navy/45"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-heading">Detail sesi</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-10 items-center rounded-lg border border-line-strong bg-white px-3 text-sm font-semibold text-navy hover:bg-sunken"
          >
            Tutup
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export default DetailSheet;
