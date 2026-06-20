import { i18n } from '../i18n';
import { el, classNames } from '../utils';
import { eventManager } from '../event';

interface CollapseOptions {
  title: string;
  orderId: string;
  section: string;
  defaultOpen?: boolean;
  renderContent: () => HTMLElement;
}

export function createCollapse(options: CollapseOptions): HTMLElement {
  const { title, orderId, section, defaultOpen = false, renderContent } = options;
  let isOpen = defaultOpen;
  let rendered = false;
  let contentEl: HTMLElement | null = null;

  const container = el(
    'div',
    {
      class: classNames('rp-collapse', { 'rp-collapse--open': isOpen })
    }
  );

  const header = el('div', { class: 'rp-collapse-header' });

  const titleEl = el('div', { class: 'rp-collapse-title' }, title);
  header.appendChild(titleEl);

  const arrow = el(
    'svg',
    {
      class: 'rp-collapse-arrow',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round'
    }
  );
  arrow.innerHTML = '<polyline points="6 9 12 15 18 9"></polyline>';
  header.appendChild(arrow);

  container.appendChild(header);

  const body = el('div', { class: 'rp-collapse-body' });
  const contentWrap = el('div', { class: 'rp-collapse-content' });
  body.appendChild(contentWrap);
  container.appendChild(body);

  header.addEventListener('click', () => {
    isOpen = !isOpen;
    container.classList.toggle('rp-collapse--open', isOpen);

    if (isOpen && !rendered) {
      contentEl = renderContent();
      contentWrap.appendChild(contentEl);
      rendered = true;
    }

    if (isOpen) {
      eventManager.emitExpand(orderId, section);
    } else {
      eventManager.emitCollapse(orderId, section);
    }
  });

  if (isOpen) {
    contentEl = renderContent();
    contentWrap.appendChild(contentEl);
    rendered = true;
  }

  return container;
}
