import { useEffect, useRef } from 'preact/hooks';
import { t } from '../state';
import { Exercises } from './Exercises';
import { Options } from './Options';

/** On a phone: the paper sheet the exercise button opens, with the rows and the options. */
export function Sheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const s = t.value.ladder;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      class="sheet"
      aria-labelledby="exercises-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // a tap on the backdrop
      }}
    >
      <div class="sheet__head">
        <span class="tag sheet__title" id="exercises-title">
          {s.sing}
        </span>
        <button type="button" class="tag sheet__close" onClick={onClose}>
          {s.close}
        </button>
      </div>
      <Exercises long onChoose={onClose} />
      <hr class="sheet__rule" />
      <Options idPrefix="sheet" />
    </dialog>
  );
}
