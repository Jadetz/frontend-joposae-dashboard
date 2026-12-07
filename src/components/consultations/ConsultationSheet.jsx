import { useLayoutEffect, useRef } from "react";

// Holds the consultation detail on screens without room for a side panel. A native <dialog> with
// showModal(), like ErrorDetailDialog: dark layer, Esc closes, focus stays inside.
function ConsultationSheet({ onClose, children }) {
  const dialogRef = useRef(null);

  // Layout effect: its cleanup runs while the dialog is still in the page, and only then can
  // close() give the focus back to the button that opened it.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = "";
    };
  }, []);

  // StrictMode runs the effect twice in development: the close event of its first cleanup arrives
  // after showModal() ran again. A dialog that is open again is not closing.
  function handleClose() {
    if (!dialogRef.current?.open) {
      onClose();
    }
  }

  // The content fills the dialog, so a click on the dialog itself landed on the dark layer.
  function handleClick(event) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="consultation-detail-title"
      onClose={handleClose}
      onClick={handleClick}
      className="enter-from-right animate-enter backdrop:animate-fade m-0 ms-auto h-dvh max-h-none w-full max-w-lg bg-card p-0 text-body shadow-xl shadow-navy/16 backdrop:bg-navy/45 sm:rounded-l-2xl"
    >
      <div className="flex h-full flex-col gap-4 overflow-y-auto p-5">
        {children}
      </div>
    </dialog>
  );
}

export default ConsultationSheet;
