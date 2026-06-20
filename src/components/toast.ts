type ToastType = 'success' | 'error' | 'warning' | 'info';

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let currentToast: HTMLElement | null = null;

export function showToast(message: string, type: ToastType = 'info', duration = 2500): void {
  if (currentToast) {
    currentToast.remove();
    currentToast = null;
  }
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }

  const toast = document.createElement('div');
  toast.className = `rp-toast rp-toast--${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  currentToast = toast;

  toastTimer = setTimeout(() => {
    if (toast.parentNode) {
      toast.style.animation = 'rp-toast-in 0.2s ease reverse';
      setTimeout(() => {
        toast.remove();
        if (currentToast === toast) {
          currentToast = null;
        }
      }, 200);
    }
  }, duration);
}

export function hideToast(): void {
  if (currentToast) {
    currentToast.remove();
    currentToast = null;
  }
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
}
