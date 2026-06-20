import type {
  SDKConfig,
  SDKInstance,
  RenderOptions,
  OrderInfo,
  ReturnProgress,
  Locale
} from './types';
import { i18n } from './i18n';
import { eventManager } from './event';
import { getElement } from './utils';
import { showToast } from './components/toast';
import { createCard } from './components/card';

import './styles.css';

export class ReturnProgressSDK implements SDKInstance {
  private config: SDKConfig;
  private initialized = false;
  private order: OrderInfo | null = null;
  private progress: ReturnProgress | null = null;
  private container: HTMLElement | null = null;
  private cardEl: HTMLElement | null = null;
  private visible = true;

  constructor() {
    this.config = {};
  }

  init(config: SDKConfig): void {
    if (this.initialized) {
      console.warn('[ReturnProgressSDK] Already initialized. Call destroy() first.');
      return;
    }
    this.config = { ...config };

    if (config.locale) {
      i18n.setLocale(config.locale);
    }
    if (config.customLocales) {
      i18n.setCustomLocales(config.customLocales);
    }
    if (config.onEvent) {
      eventManager.setGlobalCallback(config.onEvent);
    }

    this.initialized = true;
    eventManager.emitReady();
  }

  bindOrder(order: OrderInfo, progress?: ReturnProgress): void {
    this.order = order;
    this.progress = progress ?? null;
  }

  render(options: RenderOptions): void {
    if (!this.initialized) {
      throw new Error('[ReturnProgressSDK] Not initialized. Call init() first.');
    }

    const container = getElement(options.container);
    if (!container) {
      eventManager.emitError(options.order.orderId, 'Container not found', 'CONTAINER_NOT_FOUND');
      throw new Error('[ReturnProgressSDK] Container element not found.');
    }

    if (options.order) {
      this.order = options.order;
    }
    if (options.progress) {
      this.progress = options.progress;
    }

    if (!this.order) {
      eventManager.emitError(undefined, 'No order bound', 'NO_ORDER');
      throw new Error('[ReturnProgressSDK] No order bound. Call bindOrder() first or pass order in render().');
    }

    this.container = container;
    const finalProgress = this.progress;
    const showSubmitPanel = options.showSubmitPanel ?? !finalProgress;

    const doRender = (progressData: ReturnProgress | undefined) => {
      this.cardEl = createCard({
        order: this.order!,
        progress: progressData,
        showSubmitPanel,
        mode: options.mode,
        hideAmount: this.config.hideAmount,
        currency: this.config.currency ?? this.order!.currency,
        reasons: this.config.reasons,
        uploadConfig: this.config.upload,
        urgeConfig: this.config.urge,
        theme: this.config.theme,
        onSubmit: this.config.submitReturn,
        onCancel: this.config.cancelReturn,
        onUrge: this.config.urge?.urgeHandler,
        onLocaleChange: (locale) => {
          this.config.locale = locale;
        },
        onRerender: () => {
          this.rerender();
        }
      });

      container.innerHTML = '';
      container.appendChild(this.cardEl);

      if (!this.visible) {
        this.cardEl.classList.add('rp-hidden');
      }
    };

    if (!finalProgress && !showSubmitPanel && this.config.fetchProgress) {
      container.innerHTML = '';
      const loadingBox = document.createElement('div');
      loadingBox.className = 'rp-sdk rp-loading-box';
      loadingBox.innerHTML = `
        <div class="rp-spinner"></div>
        <div class="rp-loading-text">${i18n.t('common.loading')}</div>
      `;
      container.appendChild(loadingBox);

      this.config
        .fetchProgress(this.order.orderId)
        .then((progressData) => {
          this.progress = progressData;
          doRender(progressData);
        })
        .catch((err) => {
          eventManager.emitError(this.order!.orderId, err, 'FETCH_PROGRESS_FAILED');
          container.innerHTML = '';
          const errorBox = document.createElement('div');
          errorBox.className = 'rp-sdk rp-error-box';
          errorBox.innerHTML = `
            <svg class="rp-error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <div class="rp-error-msg">${i18n.t('error.fetch')}</div>
            <button class="rp-btn rp-btn--primary rp-btn--sm" type="button">${i18n.t('common.retry')}</button>
          `;
          const btn = errorBox.querySelector('button');
          btn?.addEventListener('click', () => {
            this.render(options);
          });
          container.appendChild(errorBox);
        });
    } else {
      doRender(finalProgress ?? undefined);
    }
  }

  private rerender(): void {
    if (!this.container || !this.order) return;

    this.render({
      container: this.container,
      order: this.order,
      progress: this.progress ?? undefined,
      showSubmitPanel: !this.progress,
      mode: this.cardEl?.getAttribute('data-mode') as 'card' | 'full' | undefined
    });
  }

  setLocale(locale: Locale): void {
    i18n.setLocale(locale);
    this.config.locale = locale;
    eventManager.emitChangeLanguage(locale);
    if (this.cardEl) {
      this.rerender();
    }
  }

  destroy(): void {
    if (this.cardEl) {
      this.cardEl.remove();
      this.cardEl = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
      this.container = null;
    }
    this.order = null;
    this.progress = null;
    this.initialized = false;
    eventManager.clear();
    this.config = {};
  }

  updateProgress(progress: ReturnProgress): void {
    this.progress = progress;
    if (this.cardEl && this.container && this.order) {
      this.rerender();
    }
  }

  show(): void {
    this.visible = true;
    if (this.cardEl) {
      this.cardEl.classList.remove('rp-hidden');
    }
  }

  hide(): void {
    this.visible = false;
    if (this.cardEl) {
      this.cardEl.classList.add('rp-hidden');
    }
  }

  toast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): void {
    showToast(message, type);
  }

  on(handler: Parameters<typeof eventManager.on>[0]): () => void {
    return eventManager.on(handler);
  }
}

export const sdk = new ReturnProgressSDK();
export default ReturnProgressSDK;
