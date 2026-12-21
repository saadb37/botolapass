import { Button, ErrorNote, Modal } from "../ui";

export default function ConfirmModal({ open, title, children, confirmLabel, danger = false, busy = false, error, onConfirm, onClose }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>Annuler</Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} loading={busy}>{confirmLabel}</Button>
        </>
      }
    >
      <div className="space-y-4 text-ink">{children}</div>
      {error && <ErrorNote className="mt-4">{error}</ErrorNote>}
    </Modal>
  );
}
