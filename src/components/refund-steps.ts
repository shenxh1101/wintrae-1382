import type { RefundNode } from '../types';
import { i18n } from '../i18n';
import { el, classNames, formatAmount } from '../utils';

interface RefundStepsOptions {
  nodes: RefundNode[];
  hideAmount?: boolean;
  currency?: string;
}

export function createRefundSteps(options: RefundStepsOptions): HTMLElement {
  const { nodes, hideAmount = false, currency = 'CNY' } = options;

  const container = el('div', { class: 'rp-refund-steps' });

  nodes.forEach((node) => {
    const step = el('div', {
      class: classNames('rp-refund-step', {
        'rp-refund-step--done': node.status === 'done',
        'rp-refund-step--active': node.status === 'active'
      })
    });

    const circle = el('div', { class: 'rp-refund-step-circle' });
    step.appendChild(circle);

    const label = el('div', { class: 'rp-refund-step-label' }, node.title || i18n.t(`refund.${node.key}`));
    step.appendChild(label);

    if (node.time) {
      const time = el('div', { class: 'rp-refund-step-time' }, i18n.formatDate(node.time));
      step.appendChild(time);
    }

    if (node.amount != null) {
      const amount = el(
        'div',
        { class: 'rp-refund-step-amount' },
        formatAmount(node.amount, hideAmount, currency)
      );
      step.appendChild(amount);
    } else if (node.channel) {
      const channel = el('div', { class: 'rp-refund-step-time' }, node.channel);
      step.appendChild(channel);
    }

    container.appendChild(step);
  });

  return container;
}
