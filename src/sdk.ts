import type {
  SDKConfig,
  SDKInstance,
  RenderOptions,
  OrderInfo,
  ReturnProgress,
  Locale,
  UrgeState,
  InternalNote,
  ProgressNodeKey
} from './types';
import { i18n } from './i18n';
import { eventManager } from './event';
import { getElement } from './utils';
import { DataAdapter, MappingError } from './adapter';
import { showToast } from './components/toast';
import { createCard } from './components/card';

import './styles.css';

interface OrderState {
  order: OrderInfo;
  progress: ReturnProgress | null;
  urgeState: UrgeState;
  showSubmitPanel: boolean;
  loaded: boolean;
}

export class ReturnProgressSDK implements SDKInstance {
  private config: SDKConfig;
  private initialized = false;
  private order: OrderInfo | null = null;
  private progress: ReturnProgress | null = null;
  private container: HTMLElement | null = null;
  private cardEl: HTMLElement | null = null;
  private visible = true;
  private dataAdapter: DataAdapter;
  private urgeStates: Record<string, UrgeState> = {};
  private orderStates: Record<string, OrderState> = {};
  private loadingRetryCount = 0;
  private loadingMaxRetries = 2;
  private currentOrderId: string | null = null;

  constructor() {
    this.config = {};
    this.dataAdapter = new DataAdapter();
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
    if (config.dataMapping) {
      this.dataAdapter = new DataAdapter(config.dataMapping);
    }

    this.initialized = true;
    eventManager.emitReady();
  }

  bindOrder(order: OrderInfo, progress?: ReturnProgress): void {
    try {
      this.order = this.dataAdapter.mapOrder(order);
      if (progress) {
        this.progress = this.dataAdapter.mapProgress(progress);
      } else {
        this.progress = null;
      }
    } catch (err) {
      eventManager.emitError(order.orderId, err as Error, 'DATA_MAPPING_ERROR');
      throw err;
    }
  }

  getUrgeState(orderId: string): UrgeState {
    if (!this.urgeStates[orderId]) {
      this.urgeStates[orderId] = { timestamps: [] };
    }
    return this.urgeStates[orderId];
  }

  setUrgeState(orderId: string, state: UrgeState): void {
    this.urgeStates[orderId] = state;
  }

  render(options: RenderOptions): void {
    if (!this.initialized) {
      throw new Error('[ReturnProgressSDK] Not initialized. Call init() first.');
    }

    const container = getElement(options.container);
    if (!container) {
      eventManager.emitError(undefined, 'Container not found', 'CONTAINER_NOT_FOUND');
      throw new Error('[ReturnProgressSDK] Container element not found.');
    }

    try {
      if (options.order) {
        this.order = this.dataAdapter.mapOrder(options.order);
      }
      if (options.progress) {
        this.progress = this.dataAdapter.mapProgress(options.progress);
      }
    } catch (err) {
      eventManager.emitError(undefined, err as Error, 'DATA_MAPPING_ERROR');
      this.renderMappingError(container, err as MappingError);
      return;
    }

    if (!this.order) {
      eventManager.emitError(undefined, 'No order bound', 'NO_ORDER');
      throw new Error('[ReturnProgressSDK] No order bound. Call bindOrder() first or pass order in render().');
    }

    this.container = container;
    const finalProgress = this.progress;
    const hasProgress = finalProgress != null;
    const hasFetchProgress = typeof this.config.fetchProgress === 'function';
    const showSubmitPanel = options.showSubmitPanel ?? false;

    const doRender = (progressData: ReturnProgress | undefined) => {
      const shouldShowSubmit = showSubmitPanel || (progressData == null && !hasFetchProgress);

      this.cardEl = createCard({
        order: this.order!,
        progress: progressData,
        showSubmitPanel: shouldShowSubmit,
        mode: options.mode,
        hideAmount: this.config.hideAmount,
        currency: this.config.currency ?? this.order!.currency,
        reasons: this.config.reasons,
        uploadConfig: this.config.upload,
        urgeConfig: this.config.urge,
        theme: this.config.theme,
        perProductReason: this.config.perProductReason,
        showInternalNotes: this.config.showInternalNotes ?? this.config.workspaceMode,
        urgeState: this.getUrgeState(this.order!.orderId),
        onSubmit: this.config.submitReturn,
        onCancel: this.config.cancelReturn,
        onUrge: this.config.urge?.urgeHandler,
        onUrgeStateChange: (state) => {
          this.setUrgeState(this.order!.orderId, state);
        },
        onAddNote: this.config.addNoteHandler
          ? (note) => {
              return this.config.addNoteHandler!(this.order!.orderId, note);
            }
          : undefined,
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

      this.saveCurrentOrderState(shouldShowSubmit, true);
    };

    if (!hasProgress && hasFetchProgress && !showSubmitPanel) {
      this.renderLoading(container, options);
      this.loadingRetryCount = 0;
      this.fetchAndRenderProgress(options, container);
    } else {
      this.loadingRetryCount = 0;
      doRender(finalProgress ?? undefined);
    }
  }

  private renderLoading(container: HTMLElement, options: RenderOptions): void {
    container.innerHTML = '';
    const loadingBox = document.createElement('div');
    loadingBox.className = 'rp-sdk rp-loading-box';
    loadingBox.innerHTML = `
      <div class="rp-spinner"></div>
      <div class="rp-loading-text">${i18n.t('common.loading')}</div>
    `;
    container.appendChild(loadingBox);
  }

  private fetchAndRenderProgress(options: RenderOptions, container: HTMLElement): void {
    if (!this.config.fetchProgress || !this.order) return;

    this.config
      .fetchProgress(this.order.orderId)
      .then((progressData) => {
        if (progressData != null) {
          try {
            this.progress = this.dataAdapter.mapProgress(progressData);
          } catch (err) {
            eventManager.emitError(this.order!.orderId, err as Error, 'DATA_MAPPING_ERROR');
            this.renderMappingError(container, err as MappingError);
            return;
          }
        } else {
          this.progress = null;
        }
        this.doRenderAfterFetch(options, this.progress ?? undefined);
      })
      .catch((err) => {
        this.loadingRetryCount++;
        eventManager.emitError(this.order!.orderId, err, 'FETCH_PROGRESS_FAILED');

        if (this.loadingRetryCount <= this.loadingMaxRetries) {
          setTimeout(() => {
            this.fetchAndRenderProgress(options, container);
          }, 1000 * this.loadingRetryCount);
          return;
        }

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
          <div class="rp-error-detail">${(err as Error)?.message || ''}</div>
          <div class="rp-error-actions">
            <button class="rp-btn rp-btn--primary rp-btn--sm" data-action="retry" type="button">${i18n.t('common.retry')}</button>
            <button class="rp-btn rp-btn--default rp-btn--sm" data-action="apply" type="button">${i18n.t('actions.newReturn')}</button>
          </div>
        `;
        const retryBtn = errorBox.querySelector('[data-action="retry"]');
        retryBtn?.addEventListener('click', () => {
          this.loadingRetryCount = 0;
          this.renderLoading(container, options);
          this.fetchAndRenderProgress(options, container);
        });
        const applyBtn = errorBox.querySelector('[data-action="apply"]');
        applyBtn?.addEventListener('click', () => {
          this.progress = null;
          this.doRenderAfterFetch(options, undefined);
        });
        container.appendChild(errorBox);
      });
  }

  private doRenderAfterFetch(options: RenderOptions, progress: ReturnProgress | undefined): void {
    if (!this.container || !this.order) return;

    const shouldShowSubmit = options.showSubmitPanel ?? progress == null;

    this.cardEl = createCard({
      order: this.order,
      progress,
      showSubmitPanel: shouldShowSubmit,
      mode: options.mode,
      hideAmount: this.config.hideAmount,
      currency: this.config.currency ?? this.order.currency,
      reasons: this.config.reasons,
      uploadConfig: this.config.upload,
      urgeConfig: this.config.urge,
      theme: this.config.theme,
      perProductReason: this.config.perProductReason,
      showInternalNotes: this.config.showInternalNotes ?? this.config.workspaceMode,
      urgeState: this.getUrgeState(this.order.orderId),
      onSubmit: this.config.submitReturn,
      onCancel: this.config.cancelReturn,
      onUrge: this.config.urge?.urgeHandler,
      onUrgeStateChange: (state) => {
        this.setUrgeState(this.order!.orderId, state);
      },
      onAddNote: this.config.addNoteHandler
        ? (note) => {
            return this.config.addNoteHandler!(this.order!.orderId, note);
          }
        : undefined,
      onLocaleChange: (locale) => {
        this.config.locale = locale;
      },
      onRerender: () => {
        this.rerender();
      }
    });

    this.container.innerHTML = '';
    this.container.appendChild(this.cardEl);

    if (!this.visible) {
      this.cardEl.classList.add('rp-hidden');
    }

    this.saveCurrentOrderState(shouldShowSubmit, true);
  }

  private saveCurrentOrderState(showSubmitPanel: boolean, loaded: boolean): void {
    if (!this.order) return;
    this.orderStates[this.order.orderId] = {
      order: this.order,
      progress: this.progress,
      urgeState: this.getUrgeState(this.order.orderId),
      showSubmitPanel,
      loaded
    };
    this.currentOrderId = this.order.orderId;
  }

  switchOrder(order: OrderInfo, progress?: ReturnProgress): void {
    if (!this.initialized) {
      throw new Error('[ReturnProgressSDK] Not initialized. Call init() first.');
    }
    if (!this.container) {
      throw new Error('[ReturnProgressSDK] No container rendered yet. Call render() first.');
    }

    if (this.order) {
      this.saveCurrentOrderState(!this.progress, true);
    }

    const orderId = order.orderId || (order as unknown as Record<string, unknown>)?.orderId as string;
    const cached = this.orderStates[orderId];

    try {
      if (cached) {
        this.order = cached.order;
        this.progress = cached.progress;
        this.setUrgeState(orderId, cached.urgeState);
      } else {
        this.order = this.dataAdapter.mapOrder(order);
        if (progress) {
          this.progress = this.dataAdapter.mapProgress(progress);
        } else {
          this.progress = null;
        }
      }
    } catch (err) {
      eventManager.emitError(orderId, err as Error, 'DATA_MAPPING_ERROR');
      this.renderMappingError(this.container!, err as MappingError);
      return;
    }

    eventManager.emit('switchOrder', { orderId: this.order.orderId, value: this.currentOrderId, timestamp: Date.now() });
    this.currentOrderId = this.order.orderId;

    const hasProgress = this.progress != null;
    const hasFetchProgress = typeof this.config.fetchProgress === 'function';
    const showSubmitPanel = cached ? cached.showSubmitPanel : !this.progress;

    if (!hasProgress && hasFetchProgress && !showSubmitPanel) {
      const renderOpts = { container: this.container!, order: this.order! };
      this.renderLoading(this.container!, renderOpts);
      this.loadingRetryCount = 0;
      this.fetchAndRenderProgress(renderOpts, this.container!);
    } else {
      this.rerender();
    }
  }

  private renderMappingError(container: HTMLElement, err: MappingError): void {
    container.innerHTML = '';
    const errorBox = document.createElement('div');
    errorBox.className = 'rp-sdk rp-error-box';
    errorBox.innerHTML = `
      <svg class="rp-error-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
      </svg>
      <div class="rp-error-msg">${i18n.t('error.mapping')}</div>
      <div class="rp-error-detail">
        ${err.section ? `${i18n.t('error.mappingSection')}：${err.section}<br>` : ''}
        ${i18n.t('error.mappingField')}：${err.field || 'unknown'}<br>
        ${i18n.t('error.mappingMsg')}：${err.message}
      </div>
      <div class="rp-error-hint">${i18n.t('error.mappingHint')}</div>
    `;
    container.appendChild(errorBox);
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
