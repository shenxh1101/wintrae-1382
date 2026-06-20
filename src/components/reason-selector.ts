import type { ReturnReason } from '../types';
import { i18n } from '../i18n';
import { el, classNames } from '../utils';
import { eventManager } from '../event';

export interface ReasonSelectorOptions {
  reasons: ReturnReason[];
  orderId: string;
  label?: string;
  value?: string;
  subValue?: string;
  onChange?: (value: string, subValue?: string) => void;
}

export function createReasonSelector(options: ReasonSelectorOptions): HTMLElement {
  const { reasons, orderId, label, value = '', subValue = '', onChange } = options;

  const container = el('div');

  const mainLabel = el(
    'label',
    { class: 'rp-form-label rp-form-label--required' },
    label || i18n.t('reason.title')
  );
  container.appendChild(mainLabel);

  const mainSelect = el(
    'select',
    { class: classNames('rp-select', { 'rp-select--error': !value && reasons.length > 0 }) },
    [el('option', { value: '' }, i18n.t('reason.placeholder'))]
  ) as HTMLSelectElement;

  reasons.forEach((r) => {
    const option = el('option', { value: r.value }, r.label) as HTMLOptionElement;
    if (r.value === value) option.selected = true;
    mainSelect.appendChild(option);
  });
  container.appendChild(mainSelect);

  let subSelectContainer: HTMLElement | null = null;
  let currentSubReasons: ReturnReason[] = [];
  let currentMainValue = value;

  const renderSubReasons = (mainValue: string) => {
    currentMainValue = mainValue;
    if (subSelectContainer) {
      subSelectContainer.remove();
      subSelectContainer = null;
    }

    const mainReason = reasons.find((r) => r.value === mainValue);
    if (!mainReason || !mainReason.subReasons || mainReason.subReasons.length === 0) {
      currentSubReasons = [];
      return;
    }

    currentSubReasons = mainReason.subReasons;

    subSelectContainer = el('div', { style: 'margin-top: 12px;' });

    const subLabel = el('label', { class: 'rp-form-label' }, i18n.t('reason.subPlaceholder'));
    subSelectContainer.appendChild(subLabel);

    const subSelect = el(
      'select',
      { class: 'rp-select' },
      [el('option', { value: '' }, i18n.t('reason.subPlaceholder'))]
    ) as HTMLSelectElement;

    currentSubReasons.forEach((r) => {
      const option = el('option', { value: r.value }, r.label) as HTMLOptionElement;
      if (r.value === subValue) option.selected = true;
      subSelect.appendChild(option);
    });

    subSelect.addEventListener('change', (e) => {
      const v = (e.target as HTMLSelectElement).value;
      eventManager.emitClick('subReasonChange', orderId, v);
      onChange?.(currentMainValue, v);
    });

    subSelectContainer.appendChild(subSelect);
    container.appendChild(subSelectContainer);
  };

  if (value) {
    renderSubReasons(value);
  }

  mainSelect.addEventListener('change', (e) => {
    const v = (e.target as HTMLSelectElement).value;
    mainSelect.classList.toggle('rp-select--error', !v && reasons.length > 0);
    eventManager.emitClick('reasonChange', orderId, v);
    onChange?.(v, undefined);
    renderSubReasons(v);
  });

  return container;
}

export function getReasonRequirement(reasons: ReturnReason[], value: string, subValue?: string) {
  const main = reasons.find((r) => r.value === value);
  if (!main) return { requiredImages: false, requiredRemark: false };

  if (subValue && main.subReasons) {
    const sub = main.subReasons.find((r) => r.value === subValue);
    if (sub) {
      return {
        requiredImages: sub.requiredImages ?? main.requiredImages ?? false,
        requiredRemark: sub.requiredRemark ?? main.requiredRemark ?? false
      };
    }
  }

  return {
    requiredImages: main.requiredImages ?? false,
    requiredRemark: main.requiredRemark ?? false
  };
}
