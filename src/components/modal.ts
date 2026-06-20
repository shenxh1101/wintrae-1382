import { i18n } from '../i18n';
import { el } from '../utils';

export interface ModalOptions {
  title: string;
  content: HTMLElement | string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void | boolean | Promise<void> | Promise<boolean>;
  onCancel?: () => void;
  showCancel?: boolean;
}

export function showModal(options: ModalOptions): () => void {
  const {
    title,
    content,
    confirmText = i18n.t('common.confirm'),
    cancelText = i18n.t('common.cancel'),
    onConfirm,
    onCancel,
    showCancel = true
  } = options;

  const overlay = el('div', { class: 'rp-modal-overlay' });
  const modal = el('div', { class: 'rp-modal' });

  const header = el('div', { class: 'rp-modal-header' });
  header.appendChild(el('h3', { class: 'rp-modal-title' }, title));

  const closeBtn = el(
    'button',
    { class: 'rp-modal-close', type: 'button', title: i18n.t('common.close') },
    '×'
  );
  header.appendChild(closeBtn);
  modal.appendChild(header);

  const body = el('div', { class: 'rp-modal-body' });
  if (typeof content === 'string') {
    body.textContent = content;
  } else {
    body.appendChild(content);
  }
  modal.appendChild(body);

  const footer = el('div', { class: 'rp-modal-footer' });

  if (showCancel) {
    const cancelBtn = el(
      'button',
      { class: 'rp-btn rp-btn--default', type: 'button' },
      cancelText
    );
    footer.appendChild(cancelBtn);
    cancelBtn.addEventListener('click', () => {
      onCancel?.();
      destroy();
    });
  }

  const confirmBtn = el(
    'button',
    { class: 'rp-btn rp-btn--primary', type: 'button' },
    confirmText
  );
  footer.appendChild(confirmBtn);
  confirmBtn.addEventListener('click', async () => {
    confirmBtn.classList.add('rp-btn--loading');
    (confirmBtn as HTMLButtonElement).disabled = true;
    try {
      const result = await onConfirm?.();
      if (result !== false) {
        destroy();
      }
    } finally {
      confirmBtn.classList.remove('rp-btn--loading');
      (confirmBtn as HTMLButtonElement).disabled = false;
    }
  });
  modal.appendChild(footer);

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  const destroy = () => {
    overlay.style.animation = 'rp-fade-in 0.2s ease reverse';
    setTimeout(() => {
      overlay.remove();
    }, 150);
  };

  closeBtn.addEventListener('click', () => {
    onCancel?.();
    destroy();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      onCancel?.();
      destroy();
    }
  });

  return destroy;
}
