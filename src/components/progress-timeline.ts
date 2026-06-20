import type { ProgressNode } from '../types';
import { i18n } from '../i18n';
import { el, classNames } from '../utils';

interface TimelineOptions {
  onNodeRender?: (node: ProgressNode, itemEl: HTMLElement) => void;
}

export function createProgressTimeline(nodes: ProgressNode[], options: TimelineOptions = {}): HTMLElement {
  const ul = el('ul', { class: 'rp-timeline' });

  nodes.forEach((node) => {
    const li = el('li', {
      class: classNames('rp-timeline-item', {
        'rp-timeline-item--done': node.status === 'done',
        'rp-timeline-item--active': node.status === 'active',
        'rp-timeline-item--pending': node.status === 'pending',
        'rp-timeline-item--rejected': node.status === 'rejected'
      })
    });

    const dot = el('div', { class: 'rp-timeline-dot' });
    li.appendChild(dot);

    const content = el('div', { class: 'rp-timeline-content' });

    const titleRow = el('div', { class: 'rp-timeline-title' });
    const titleText = el('span', {}, node.title || i18n.t(`node.${node.key}`));
    titleRow.appendChild(titleText);

    if (node.time) {
      const timeEl = el('span', { class: 'rp-timeline-time' }, i18n.formatDate(node.time));
      titleRow.appendChild(timeEl);
    }
    content.appendChild(titleRow);

    if (node.description) {
      const desc = el('div', { class: 'rp-timeline-desc' }, node.description);
      content.appendChild(desc);
    }

    if (node.operator) {
      const op = el('div', { class: 'rp-timeline-operator' }, node.operator);
      content.appendChild(op);
    }

    if (options.onNodeRender) {
      options.onNodeRender(node, content);
    }

    li.appendChild(content);
    ul.appendChild(li);
  });

  return ul;
}
