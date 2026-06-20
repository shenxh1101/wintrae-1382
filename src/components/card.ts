import type {
  OrderInfo,
  ReturnProgress,
  ReturnReason,
  UploadedImage,
  UploadOptions,
  Locale,
  ThemeConfig,
  URGEConfig,
  ReturnAddress,
  ProgressStatus,
  UrgeState,
  ProductReturnData,
  ReturnSubmitData,
  InternalNote,
  ProgressNodeKey,
  SDKEventData
} from '../types';
import { i18n } from '../i18n';
import { eventManager } from '../event';
import { el, classNames, copyToClipboard, maskPhone, formatAmount } from '../utils';
import { mergeTheme, applyTheme } from '../theme';
import { showToast } from './toast';
import { createLangSwitcher } from './lang-switcher';
import { createProgressTimeline } from './progress-timeline';
import { createRefundSteps } from './refund-steps';
import { createLogistics } from './logistics';
import { createCollapse } from './collapse';
import { createReasonSelector, getReasonRequirement } from './reason-selector';
import { createImageUpload } from './image-upload';
import { showModal } from './modal';

export interface CardOptions {
  order: OrderInfo;
  progress?: ReturnProgress;
  showSubmitPanel?: boolean;
  mode?: 'card' | 'full';
  hideAmount?: boolean;
  currency?: string;
  reasons?: ReturnReason[];
  uploadConfig?: UploadOptions;
  urgeConfig?: URGEConfig;
  theme?: Partial<ThemeConfig>;
  perProductReason?: boolean;
  urgeState?: UrgeState;
  showInternalNotes?: boolean;
  showLangSwitcher?: boolean;
  locales?: Locale[];
  onSubmit?: (data: ReturnSubmitData) => Promise<void>;
  onCancel?: (orderId: string, reason?: string) => Promise<void>;
  onUrge?: (orderId: string) => Promise<void>;
  onUrgeStateChange?: (state: UrgeState) => void;
  onAddNote?: (note: { nodeKey?: ProgressNodeKey; content: string }) => Promise<InternalNote>;
  onLocaleChange?: (locale: Locale) => void;
  onRerender?: () => void;
}

const DEFAULT_REASONS: ReturnReason[] = [
  { value: 'quality', label: '商品质量问题', requiredImages: true },
  { value: 'mismatch', label: '商品与描述不符', requiredImages: true },
  { value: 'size', label: '尺码/规格不合适' },
  {
    value: 'damage',
    label: '商品破损/漏发',
    requiredImages: true,
    subReasons: [
      { value: 'damage_shipping', label: '运输途中破损' },
      { value: 'damage_missing', label: '商品漏发' },
      { value: 'damage_parts', label: '配件缺失' }
    ]
  },
  { value: 'wrong', label: '发错商品', requiredImages: true },
  { value: 'fake', label: '怀疑假货', requiredImages: true },
  { value: 'notWant', label: '不想要了' },
  { value: 'other', label: '其他原因', requiredRemark: true }
];

export function createCard(options: CardOptions): HTMLElement {
  const {
    order,
    progress,
    showSubmitPanel = false,
    mode = 'full',
    hideAmount = false,
    currency = 'CNY',
    reasons = DEFAULT_REASONS,
    uploadConfig = {},
    urgeConfig = { enabled: false },
    theme: customTheme,
    perProductReason = false,
    urgeState: initialUrgeState,
    showInternalNotes = false,
    showLangSwitcher = true,
    locales,
    onSubmit,
    onCancel,
    onUrge,
    onUrgeStateChange,
    onAddNote,
    onLocaleChange,
    onRerender
  } = options;

  const theme = mergeTheme(customTheme);
  const urgeState: UrgeState = initialUrgeState || { timestamps: [] };

  const wrapper = el('div', { class: 'rp-sdk' });
  applyTheme(wrapper, theme);

  const card = el('div', { class: 'rp-card' });
  wrapper.appendChild(card);

  interface ProductFormState {
    reasonValue: string;
    subReasonValue: string;
    remarkValue: string;
    uploadedImages: UploadedImage[];
  }

  const productFormStates: Record<string, ProductFormState> = {};
  order.products.forEach((p) => {
    productFormStates[p.id] = {
      reasonValue: '',
      subReasonValue: '',
      remarkValue: '',
      uploadedImages: []
    };
  });

  let reasonValue = '';
  let subReasonValue = '';
  let remarkValue = '';
  let uploadedImages: UploadedImage[] = [];

  const openAddNoteModal = (nodeKey?: ProgressNodeKey) => {
    const textarea = el('textarea', {
      class: 'rp-textarea',
      placeholder: i18n.t('note.placeholder'),
      rows: '4'
    }) as HTMLTextAreaElement;
    const box = el('div');
    box.appendChild(textarea);

    const destroy = showModal({
      title: i18n.t('note.addTitle'),
      content: box,
      onConfirm: async () => {
        const content = textarea.value.trim();
        if (!content) {
          showToast(i18n.t('note.emptyHint'), 'warning');
          return false;
        }
        try {
          if (onAddNote) {
            await onAddNote({ nodeKey, content });
          }
          eventManager.emit('addNote', { orderId: order.orderId, nodeKey, content, timestamp: Date.now() } as unknown as SDKEventData);
          showToast(i18n.t('note.addSuccess'), 'success');
          onRerender?.();
          return true;
        } catch (err) {
          showToast(i18n.t('note.addFailed'), 'error');
          return false;
        }
      }
    });
  };

  const renderInternalNotes = (parent: HTMLElement, notes: InternalNote[] | undefined, nodeKey?: ProgressNodeKey) => {
    if (!showInternalNotes || !notes || notes.length === 0) return;

    const notesWrap = el('div', { class: 'rp-internal-notes' });
    notes.forEach((note) => {
      const noteItem = el('div', { class: 'rp-internal-note' });
      const noteHead = el('div', { class: 'rp-internal-note__head' });
      noteHead.appendChild(el('span', { class: 'rp-internal-note__badge' }, i18n.t('note.badge')));
      if (note.operator) {
        noteHead.appendChild(el('span', { class: 'rp-internal-note__operator' }, note.operator));
      }
      if (note.createdAt) {
        noteHead.appendChild(el('span', { class: 'rp-internal-note__time' }, note.createdAt));
      }
      noteItem.appendChild(noteHead);
      noteItem.appendChild(el('div', { class: 'rp-internal-note__content' }, note.content));
      notesWrap.appendChild(noteItem);
    });
    parent.appendChild(notesWrap);
  };

  const renderAddNoteBtn = (parent: HTMLElement, nodeKey?: ProgressNodeKey) => {
    if (!showInternalNotes || !onAddNote) return;
    const btn = el('button', { class: 'rp-add-note-btn' }, `+ ${i18n.t('note.addBtn')}`);
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openAddNoteModal(nodeKey);
    });
    parent.appendChild(btn);
  };

  const render = () => {
    card.innerHTML = '';
    renderHeader();
    renderBody();
  };

  const renderHeader = () => {
    const header = el('div', { class: 'rp-card-header' });

    const titleIcon = el(
      'svg',
      {
        class: 'rp-card-title-icon',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '2',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }
    );
    titleIcon.innerHTML = `
      <path d="M21 8V7l-3 2-3-2v1"></path>
      <path d="M3 5h18v9H3z"></path>
      <path d="M7 13V5"></path>
      <path d="M17 13V5"></path>
      <path d="M3 21h18"></path>
      <path d="M6 17l3 3 3-3"></path>
    `;

    const titleText = el('span', {}, i18n.t('card.title'));
    const title = el('h2', { class: 'rp-card-title' }, [titleIcon, titleText]);
    header.appendChild(title);

    const actions = el('div', { class: 'rp-card-actions' });

    if (showSubmitPanel) {
      const typeBadge = el(
        'span',
        { class: 'rp-status-badge rp-status-badge--pending' },
        i18n.t(`return.type.${order.returnType}`)
      );
      actions.appendChild(typeBadge);
    } else if (progress) {
      const statusBadge = el(
        'span',
        { class: `rp-status-badge rp-status-badge--${progress.status}` },
        i18n.t(`status.${progress.status}`)
      );
      actions.appendChild(statusBadge);
    }

    if (showLangSwitcher) {
      const switcher = createLangSwitcher({
        locales,
        onChange: (locale) => {
          onLocaleChange?.(locale);
          onRerender?.();
        }
      });
      actions.appendChild(switcher);
    }

    header.appendChild(actions);
    card.appendChild(header);
  };

  const renderBody = () => {
    const body = el('div', { class: 'rp-card-body' });

    renderOrderInfo(body);
    renderProductList(body);

    if (showSubmitPanel) {
      renderSubmitForm(body);
    } else if (progress) {
      renderProgressView(body);
    } else {
      renderLoading(body);
    }

    card.appendChild(body);
  };

  const renderOrderInfo = (parent: HTMLElement) => {
    const section = el('div', { class: 'rp-section' });

    const rows: [string, HTMLElement | string][] = [];

    rows.push([
      i18n.t('card.orderNo'),
      (() => {
        const wrap = el('span', {});
        wrap.appendChild(el('span', { class: 'rp-info-value--mono' }, order.orderNo));
        const copyBtn = el(
          'button',
          {
            class: 'rp-info-copy-btn',
            type: 'button'
          },
          i18n.t('common.copy')
        );
        copyBtn.addEventListener('click', async () => {
          eventManager.emitClick('copyOrderNo', order.orderId, order.orderNo);
          const ok = await copyToClipboard(order.orderNo);
          if (ok) showToast(i18n.t('common.copied'), 'success');
        });
        wrap.appendChild(copyBtn);
        return wrap;
      })()
    ]);

    if (order.returnOrderNo) {
      rows.push([
        i18n.t('card.returnOrderNo'),
        (() => {
          const wrap = el('span', {});
          wrap.appendChild(el('span', { class: 'rp-info-value--mono' }, order.returnOrderNo));
          const copyBtn = el(
            'button',
            {
              class: 'rp-info-copy-btn',
              type: 'button'
            },
            i18n.t('common.copy')
          );
          copyBtn.addEventListener('click', async () => {
            eventManager.emitClick('copyReturnOrderNo', order.orderId, order.returnOrderNo);
            const ok = await copyToClipboard(order.returnOrderNo!);
            if (ok) {
              showToast(i18n.t('common.copied'), 'success');
              eventManager.emitCopyReturnOrderNo(order.orderId, order.returnOrderNo!);
            }
          });
          wrap.appendChild(copyBtn);
          return wrap;
        })()
      ]);
    }

    if (progress?.estimatedCompletionTime && !showSubmitPanel) {
      rows.push([
        i18n.t('card.estimatedTime'),
        i18n.formatDate(progress.estimatedCompletionTime)
      ]);
    }

    if (order.refundAmount != null) {
      rows.push([
        i18n.t('card.refundAmount'),
        el('strong', { style: 'color: var(--rp-danger);' }, formatAmount(order.refundAmount, hideAmount, currency))
      ]);
    }

    rows.push([
      i18n.t('card.totalAmount'),
      formatAmount(order.totalAmount, hideAmount, currency)
    ]);

    rows.forEach(([label, value]) => {
      const row = el('div', { class: 'rp-info-row' });
      row.appendChild(el('span', { class: 'rp-info-label' }, label));
      const valueWrap = el('span', { class: 'rp-info-value' });
      if (typeof value === 'string') {
        valueWrap.textContent = value;
      } else {
        valueWrap.appendChild(value);
      }
      row.appendChild(valueWrap);
      section.appendChild(row);
    });

    parent.appendChild(section);
  };

  const renderProductList = (parent: HTMLElement) => {
    const section = el('div', { class: 'rp-section' });
    section.appendChild(el('h3', { class: 'rp-section-title' }, i18n.t('card.productInfo')));

    const list = el('div', { class: 'rp-product-list' });

    order.products.forEach((product) => {
      const item = el('div', { class: 'rp-product-item' });
      item.addEventListener('click', () => {
        eventManager.emitClick('productItem', order.orderId, product.id);
      });

      const img = el('img', {
        src: product.image,
        alt: product.name,
        class: 'rp-product-image'
      }) as HTMLImageElement;
      img.onerror = () => {
        img.src =
          'data:image/svg+xml,' +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#f3f4f6"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#9ca3af" font-size="12">N/A</text></svg>`
          );
      };
      item.appendChild(img);

      const info = el('div', { class: 'rp-product-info' });
      const name = el('p', { class: 'rp-product-name' }, product.name);
      info.appendChild(name);

      const meta = el('div', { class: 'rp-product-meta' });
      if (product.spec) {
        meta.appendChild(el('span', { class: 'rp-product-spec' }, product.spec));
      }
      const qtyPrice = el('span', { class: 'rp-product-qty-price' }, [
        `x${product.quantity} `,
        el('span', { class: 'rp-product-price' }, formatAmount(product.price, hideAmount, currency))
      ]);
      meta.appendChild(qtyPrice);
      info.appendChild(meta);

      item.appendChild(info);
      list.appendChild(item);
    });

    section.appendChild(list);
    parent.appendChild(section);
  };

  const renderProgressView = (parent: HTMLElement) => {
    if (!progress) return;

    const timelineSection = el('div', { class: 'rp-section' });
    timelineSection.appendChild(el('h3', { class: 'rp-section-title' }, i18n.t('progress.title')));
    timelineSection.appendChild(
      createProgressTimeline(progress.progressNodes, {
        onNodeRender: (node, contentEl) => {
          renderInternalNotes(contentEl, node.internalNotes, node.key);
          renderAddNoteBtn(contentEl, node.key);
        }
      })
    );
    parent.appendChild(timelineSection);

    if (progress.audit) {
      const auditSection = el('div', { class: 'rp-section' });
      auditSection.appendChild(el('h3', { class: 'rp-section-title' }, i18n.t('audit.title')));
      auditSection.appendChild(renderAuditResult(progress.audit));
      parent.appendChild(auditSection);
    }

    if (progress.returnAddress && progress.status !== 'completed' && progress.status !== 'cancelled' && progress.status !== 'rejected') {
      const addressSection = el('div', { class: 'rp-section' });
      addressSection.appendChild(
        createCollapse({
          title: i18n.t('address.title'),
          orderId: order.orderId,
          section: 'address',
          defaultOpen: progress.status === 'approved' || progress.status === 'shipping',
          renderContent: () => renderReturnAddress(progress.returnAddress!)
        })
      );
      parent.appendChild(addressSection);
    }

    if (progress.logistics && (progress.status === 'shipping' || progress.status === 'received' || progress.status === 'processing')) {
      const logisticsSection = el('div', { class: 'rp-section' });
      logisticsSection.appendChild(
        createCollapse({
          title: i18n.t('logistics.title'),
          orderId: order.orderId,
          section: 'logistics',
          defaultOpen: true,
          renderContent: () => createLogistics({ data: progress.logistics!, orderId: order.orderId })
        })
      );
      parent.appendChild(logisticsSection);
    }

    if (progress.refundNodes.length > 0 && order.returnType !== 'exchange') {
      const refundSection = el('div', { class: 'rp-section' });
      refundSection.appendChild(el('h3', { class: 'rp-section-title' }, i18n.t('refund.title')));
      refundSection.appendChild(
        createRefundSteps({
          nodes: progress.refundNodes,
          hideAmount,
          currency
        })
      );
      parent.appendChild(refundSection);
    }

    if (showInternalNotes && (progress.internalNotes || onAddNote)) {
      const notesSection = el('div', { class: 'rp-section' });
      notesSection.appendChild(el('h3', { class: 'rp-section-title' }, i18n.t('note.sectionTitle')));
      renderInternalNotes(notesSection, progress.internalNotes);
      renderAddNoteBtn(notesSection);
      parent.appendChild(notesSection);
    }

    renderActions(parent, progress.status, progress.canUrge, progress.canCancel);
  };

  const renderAuditResult = (audit: NonNullable<ReturnProgress['audit']>) => {
    const box = el('div', {
      class: classNames('rp-audit-box', {
        'rp-audit-box--approved': audit.status === 'approved',
        'rp-audit-box--rejected': audit.status === 'rejected'
      })
    });

    const header = el('div', { class: 'rp-audit-header' }, i18n.t(`audit.${audit.status}`));
    box.appendChild(header);

    if (audit.auditor) {
      box.appendChild(
        el('div', { class: 'rp-info-row' }, [
          el('span', { class: 'rp-info-label' }, i18n.t('audit.auditor')),
          el('span', { class: 'rp-info-value' }, audit.auditor)
        ])
      );
    }
    if (audit.auditTime) {
      box.appendChild(
        el('div', { class: 'rp-info-row' }, [
          el('span', { class: 'rp-info-label' }, i18n.t('audit.time')),
          el('span', { class: 'rp-info-value' }, i18n.formatDate(audit.auditTime))
        ])
      );
    }
    if (audit.reason) {
      box.appendChild(
        el('div', { class: 'rp-info-row' }, [
          el('span', { class: 'rp-info-label' }, i18n.t('audit.reason')),
          el('span', { class: 'rp-info-value' }, audit.reason)
        ])
      );
    }
    if (audit.remark) {
      box.appendChild(
        el('div', { class: 'rp-info-row' }, [
          el('span', { class: 'rp-info-label' }, i18n.t('audit.remark')),
          el('span', { class: 'rp-info-value' }, audit.remark)
        ])
      );
    }

    return box;
  };

  const renderReturnAddress = (address: ReturnAddress) => {
    const box = el('div', { class: 'rp-address-box' });

    const copyAllBtn = el(
      'button',
      {
        class: 'rp-btn rp-btn--default rp-btn--sm rp-copy-all-btn',
        type: 'button'
      },
      i18n.t('address.copyAll')
    );
    copyAllBtn.addEventListener('click', async () => {
      eventManager.emitClick('copyAddress', order.orderId);
      const full = `${address.name} ${address.phone} ${address.province}${address.city}${address.district}${address.detail}${address.zipCode ? ' ' + address.zipCode : ''}`;
      const ok = await copyToClipboard(full);
      if (ok) showToast(i18n.t('common.copied'), 'success');
    });
    box.appendChild(copyAllBtn);

    const top = el('div', { class: 'rp-address-top' });
    top.appendChild(
      el('div', { class: 'rp-address-row' }, [
        el('span', { class: 'rp-address-label' }, i18n.t('address.name')),
        el('span', { class: 'rp-address-value' }, address.name)
      ])
    );
    top.appendChild(
      el('div', { class: 'rp-address-row' }, [
        el('span', { class: 'rp-address-label' }, i18n.t('address.phone')),
        el('span', { class: 'rp-address-value' }, maskPhone(address.phone))
      ])
    );
    box.appendChild(top);

    const bottom = el('div', { class: 'rp-address-bottom' });
    bottom.appendChild(
      el('div', { class: 'rp-address-row' }, [
        el('span', { class: 'rp-address-label' }, i18n.t('address.detail')),
        el(
          'span',
          { class: 'rp-address-value' },
          `${address.province} ${address.city} ${address.district} ${address.detail}`
        )
      ])
    );
    if (address.zipCode) {
      bottom.appendChild(
        el('div', { class: 'rp-address-row' }, [
          el('span', { class: 'rp-address-label' }, i18n.t('address.zipCode')),
          el('span', { class: 'rp-address-value' }, address.zipCode)
        ])
      );
    }
    box.appendChild(bottom);

    return box;
  };

  const renderActions = (
    parent: HTMLElement,
    status: ProgressStatus,
    canUrge = false,
    canCancel = false
  ) => {
    const actions: HTMLElement[] = [];

    if (canUrge && urgeConfig.enabled) {
      const urgeBtn = el(
        'button',
        { class: 'rp-btn rp-btn--default', type: 'button' },
        i18n.t('actions.urge')
      );
      urgeBtn.addEventListener('click', async () => {
        eventManager.emitClick('urge', order.orderId);
        const cooldown = (urgeConfig.cooldownMinutes ?? 5) * 60 * 1000;
        const now = Date.now();
        while (urgeState.timestamps.length > 0 && urgeState.timestamps[0] < now - cooldown) {
          urgeState.timestamps.shift();
        }
        if (urgeConfig.maxTimes && urgeState.timestamps.length >= urgeConfig.maxTimes) {
          showToast(i18n.t('actions.urgeMaxTimes', { maxTimes: String(urgeConfig.maxTimes) }), 'warning');
          return;
        }
        if (urgeState.timestamps.length > 0 && now - urgeState.timestamps[urgeState.timestamps.length - 1] < cooldown) {
          showToast(i18n.t('actions.urgeCooldown'), 'warning');
          return;
        }

        urgeBtn.classList.add('rp-btn--loading');
        (urgeBtn as HTMLButtonElement).disabled = true;
        try {
          if (urgeConfig.urgeHandler) {
            await urgeConfig.urgeHandler(order.orderId);
          } else if (onUrge) {
            await onUrge(order.orderId);
          }
          urgeState.timestamps.push(now);
          onUrgeStateChange?.(urgeState);
          showToast(i18n.t('actions.urgeSuccess'), 'success');
          eventManager.emitUrge(order.orderId);
        } catch (err) {
          eventManager.emitError(order.orderId, err as Error, 'URGE_FAILED');
          showToast((err as Error).message || i18n.t('error.network'), 'error');
        } finally {
          urgeBtn.classList.remove('rp-btn--loading');
          (urgeBtn as HTMLButtonElement).disabled = false;
        }
      });
      actions.push(urgeBtn);
    }

    if (canCancel && (status === 'pending' || status === 'approved')) {
      const cancelBtn = el(
        'button',
        { class: 'rp-btn rp-btn--danger', type: 'button' },
        i18n.t('actions.cancel')
      );
      cancelBtn.addEventListener('click', () => {
        eventManager.emitClick('cancel', order.orderId);
        showModal({
          title: i18n.t('actions.cancel'),
          content: (() => {
            const wrap = el('div', {});
            wrap.appendChild(el('p', { style: 'margin: 0 0 16px 0;' }, i18n.t('actions.cancelConfirm')));
            return wrap;
          })(),
          confirmText: i18n.t('common.confirm'),
          cancelText: i18n.t('common.close'),
          onConfirm: async () => {
            try {
              if (onCancel) {
                await onCancel(order.orderId);
              }
              showToast(i18n.t('actions.cancelSuccess'), 'success');
              eventManager.emitCancel(order.orderId);
              onRerender?.();
            } catch (err) {
              eventManager.emitError(order.orderId, err as Error, 'CANCEL_FAILED');
              showToast(i18n.t('error.cancel'), 'error');
              throw err;
            }
          }
        });
      });
      actions.push(cancelBtn);
    }

    if (actions.length > 0) {
      const bar = el('div', { class: 'rp-actions-bar' }, actions);
      parent.appendChild(bar);
    }
  };

  const renderSubmitForm = (parent: HTMLElement) => {
    const section = el('div', { class: 'rp-section' });

    if (perProductReason) {
      order.products.forEach((product, index) => {
        const productCard = el('div', { class: 'rp-product-form-card' });
        const state = productFormStates[product.id];

        const productHeader = el('div', { class: 'rp-product-form-header' });
        const productImg = el('img', {
          src: product.image,
          alt: product.name,
          class: 'rp-product-form-image'
        }) as HTMLImageElement;
        productImg.onerror = () => {
          productImg.src =
            'data:image/svg+xml,' +
            encodeURIComponent(
              `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><rect width="48" height="48" fill="#f3f4f6"/><text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#9ca3af" font-size="12">N/A</text></svg>`
            );
        };
        productHeader.appendChild(productImg);

        const productMeta = el('div', { class: 'rp-product-form-meta' });
        productMeta.appendChild(el('div', { class: 'rp-product-form-name' }, product.name));
        if (product.spec) {
          productMeta.appendChild(el('div', { class: 'rp-product-form-spec' }, product.spec));
        }
        productMeta.appendChild(
          el('div', { class: 'rp-product-form-price' }, [
            `x${product.quantity} `,
            formatAmount(product.price, hideAmount, currency)
          ])
        );
        productHeader.appendChild(productMeta);
        productCard.appendChild(productHeader);

        const reasonGroup = el('div', { class: 'rp-form-group' });
        reasonGroup.appendChild(
          createReasonSelector({
            reasons,
            orderId: order.orderId,
            label: i18n.t('product.reason.label', { index: String(index + 1) }),
            value: state.reasonValue,
            subValue: state.subReasonValue,
            onChange: (v, sv) => {
              state.reasonValue = v;
              state.subReasonValue = sv || '';
            }
          })
        );
        productCard.appendChild(reasonGroup);

        const remarkGroup = el('div', { class: 'rp-form-group' });
        const remarkLabel = el('label', { class: 'rp-form-label' }, i18n.t('remark.title'));
        remarkGroup.appendChild(remarkLabel);
        const textarea = el('textarea', {
          class: 'rp-textarea',
          placeholder: i18n.t('remark.placeholder'),
          maxlength: '500',
          rows: '3',
          'data-product-id': product.id
        }) as HTMLTextAreaElement;
        if (state.remarkValue) textarea.value = state.remarkValue;
        textarea.addEventListener('input', () => {
          state.remarkValue = textarea.value;
          counter.textContent = `${textarea.value.length}/500`;
        });
        remarkGroup.appendChild(textarea);
        const counter = el(
          'span',
          { class: 'rp-textarea-count' },
          `${state.remarkValue.length}/500`
        );
        remarkGroup.appendChild(counter);
        productCard.appendChild(remarkGroup);

        const uploadGroup = el('div', { class: 'rp-form-group' });
        uploadGroup.appendChild(
          createImageUpload({
            orderId: order.orderId,
            config: uploadConfig,
            value: state.uploadedImages,
            onChange: (images) => {
              state.uploadedImages = images;
            }
          })
        );
        productCard.appendChild(uploadGroup);

        section.appendChild(productCard);
      });
    } else {
      const reasonGroup = el('div', { class: 'rp-form-group' });
      reasonGroup.appendChild(
        createReasonSelector({
          reasons,
          orderId: order.orderId,
          value: reasonValue,
          subValue: subReasonValue,
          onChange: (v, sv) => {
            reasonValue = v;
            subReasonValue = sv || '';
          }
        })
      );
      section.appendChild(reasonGroup);

      const remarkGroup = el('div', { class: 'rp-form-group' });
      const remarkLabel = el('label', { class: 'rp-form-label' }, i18n.t('remark.title'));
      remarkGroup.appendChild(remarkLabel);
      const textarea = el('textarea', {
        class: 'rp-textarea',
        placeholder: i18n.t('remark.placeholder'),
        maxlength: '500',
        rows: '4'
      }) as HTMLTextAreaElement;
      if (remarkValue) textarea.value = remarkValue;
      textarea.addEventListener('input', () => {
        remarkValue = textarea.value;
        const count = textarea.value.length;
        counter.textContent = `${count}/500`;
      });
      remarkGroup.appendChild(textarea);
      const counter = el(
        'span',
        { class: 'rp-textarea-count' },
        `${remarkValue.length}/500`
      );
      remarkGroup.appendChild(counter);
      section.appendChild(remarkGroup);

      const uploadGroup = el('div', { class: 'rp-form-group' });
      uploadGroup.appendChild(
        createImageUpload({
          orderId: order.orderId,
          config: uploadConfig,
          value: uploadedImages,
          onChange: (images) => {
            uploadedImages = images;
          }
        })
      );
      section.appendChild(uploadGroup);
    }

    parent.appendChild(section);

    const actions = el('div', { class: 'rp-actions-bar' });
    const submitBtn = el(
      'button',
      { class: 'rp-btn rp-btn--primary rp-btn--block', type: 'button' },
      i18n.t('common.submit')
    );
    submitBtn.addEventListener('click', async () => {
      let submitData: ReturnSubmitData;

      if (perProductReason) {
        const productReturns: ProductReturnData[] = [];
        let hasError = false;

        for (const product of order.products) {
          const state = productFormStates[product.id];
          const requirement = getReasonRequirement(
            reasons,
            state.reasonValue,
            state.subReasonValue
          );

          if (!state.reasonValue) {
            showToast(`${product.name}: ${i18n.t('reason.title')}${i18n.t('common.required')}`, 'warning');
            hasError = true;
            break;
          }
          if (requirement.requiredImages && state.uploadedImages.length === 0) {
            showToast(`${product.name}: ${i18n.t('upload.title')}${i18n.t('common.required')}`, 'warning');
            hasError = true;
            break;
          }
          if (requirement.requiredRemark && !state.remarkValue.trim()) {
            showToast(`${product.name}: ${i18n.t('remark.title')}${i18n.t('common.required')}`, 'warning');
            hasError = true;
            break;
          }

          productReturns.push({
            productId: product.id,
            returnType: order.returnType,
            quantity: product.quantity || 1,
            reasonValue: state.reasonValue,
            subReasonValue: state.subReasonValue || undefined,
            remark: state.remarkValue || undefined,
            images: state.uploadedImages
          });
        }

        if (hasError) return;

        submitData = {
          orderId: order.orderId,
          productReturns
        };
      } else {
        const requirement = getReasonRequirement(reasons, reasonValue, subReasonValue);

        if (!reasonValue) {
          showToast(i18n.t('error.validation'), 'warning');
          return;
        }
        if (requirement.requiredImages && uploadedImages.length === 0) {
          showToast(i18n.t('upload.title') + i18n.t('common.required'), 'warning');
          return;
        }
        if (requirement.requiredRemark && !remarkValue.trim()) {
          showToast(i18n.t('remark.title') + i18n.t('common.required'), 'warning');
          return;
        }

        submitData = {
          orderId: order.orderId,
          productReturns: [],
          reasonValue,
          subReasonValue: subReasonValue || undefined,
          remark: remarkValue || undefined,
          images: uploadedImages
        };
      }

      submitBtn.classList.add('rp-btn--loading');
      (submitBtn as HTMLButtonElement).disabled = true;
      try {
        eventManager.emitSubmit(order.orderId, submitData);
        if (onSubmit) {
          await onSubmit(submitData);
        }
        showToast(i18n.t('common.submit'), 'success');
        onRerender?.();
      } catch (err) {
        eventManager.emitError(order.orderId, err as Error, 'SUBMIT_FAILED');
        showToast(i18n.t('error.submit'), 'error');
      } finally {
        submitBtn.classList.remove('rp-btn--loading');
        (submitBtn as HTMLButtonElement).disabled = false;
      }
    });
    actions.appendChild(submitBtn);
    parent.appendChild(actions);
  };

  const renderLoading = (parent: HTMLElement) => {
    const box = el('div', { class: 'rp-loading-box' });
    box.appendChild(el('div', { class: 'rp-spinner' }));
    box.appendChild(el('div', { class: 'rp-loading-text' }, i18n.t('common.loading')));
    parent.appendChild(box);
  };

  render();
  return wrapper;
}
