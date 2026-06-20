import { i18n } from './i18n';

export function uid(prefix = 'rp'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.top = '-9999px';
    textarea.setAttribute('readonly', '');
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  } catch {
    return false;
  }
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (this: unknown, ...args: Parameters<T>) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  fn: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return function (this: unknown, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

export function getElement(container: HTMLElement | string): HTMLElement | null {
  if (typeof container === 'string') {
    return document.querySelector(container);
  }
  return container;
}

export function el(
  tag: string,
  attrs?: Record<string, unknown> | null,
  children?: (HTMLElement | string | null | undefined)[] | HTMLElement | string | null
): HTMLElement {
  const element = document.createElement(tag);
  if (attrs) {
    Object.entries(attrs).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      if (key === 'class') {
        element.className = String(value);
      } else if (key === 'style') {
        element.setAttribute('style', String(value));
      } else if (key.startsWith('on')) {
        element.setAttribute(key, String(value));
      } else if (key === 'data' && typeof value === 'object' && value !== null) {
        Object.entries(value as Record<string, string>).forEach(([k, v]) => {
          element.dataset[k] = v;
        });
      } else if (key === 'multiple' || key === 'disabled' || key === 'readonly' || key === 'required' || key === 'checked') {
        if (value) {
          element.setAttribute(key, key);
        }
      } else {
        element.setAttribute(key, String(value));
      }
    });
  }
  if (children != null) {
    const childArray = Array.isArray(children) ? children : [children];
    childArray.forEach((child) => {
      if (child == null) return;
      if (typeof child === 'string') {
        element.appendChild(document.createTextNode(child));
      } else {
        element.appendChild(child);
      }
    });
  }
  return element;
}

export function sanitizeHTML(html: string): string {
  const div = document.createElement('div');
  div.textContent = html;
  return div.innerHTML;
}

export function maskPhone(phone: string): string {
  if (phone.length <= 7) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

export function formatAmount(
  amount: number | undefined,
  hideAmount: boolean,
  currency = 'CNY'
): string {
  if (hideAmount) return i18n.t('card.amount.hidden');
  if (amount == null) return '-';
  return i18n.formatCurrency(amount, currency);
}

export function classNames(...args: (string | undefined | null | false | Record<string, boolean>)[]): string {
  const classes: string[] = [];
  args.forEach((arg) => {
    if (!arg) return;
    if (typeof arg === 'string') {
      classes.push(arg);
    } else if (typeof arg === 'object') {
      Object.entries(arg).forEach(([key, value]) => {
        if (value) classes.push(key);
      });
    }
  });
  return classes.join(' ');
}

export function validateImageFile(
  file: File,
  accept: string[],
  maxSize: number
): { valid: boolean; error?: string } {
  if (accept.length > 0) {
    const mimeType = file.type;
    const ext = '.' + file.name.split('.').pop()?.toLowerCase();
    const isAcceptType = accept.some((t) => {
      if (t.startsWith('.')) return ext === t;
      if (t.endsWith('/*')) {
        const prefix = t.replace('/*', '');
        return mimeType.startsWith(prefix + '/');
      }
      return mimeType === t;
    });
    if (!isAcceptType) {
      return { valid: false, error: i18n.t('upload.invalidType') };
    }
  }
  if (file.size > maxSize * 1024 * 1024) {
    return { valid: false, error: i18n.t('upload.tooLarge', { maxSize }) };
  }
  return { valid: true };
}

export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
