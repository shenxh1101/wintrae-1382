import type { LogisticsInfo } from '../types';
import { i18n } from '../i18n';
import { el, classNames, copyToClipboard } from '../utils';
import { eventManager } from '../event';
import { showToast } from './toast';

interface LogisticsOptions {
  data: LogisticsInfo;
  orderId: string;
  showAll?: boolean;
}

const INITIAL_VISIBLE_COUNT = 3;

export function createLogistics(options: LogisticsOptions): HTMLElement {
  const { data, orderId } = options;
  let showAll = options.showAll ?? false;

  const box = el('div', { class: 'rp-logistics-box' });

  const header = el('div', { class: 'rp-logistics-header' });

  const leftPart = el('div', {});
  const companyEl = el('div', { class: 'rp-logistics-company' }, data.company);
  leftPart.appendChild(companyEl);

  const statusTag = el(
    'span',
    { class: `rp-logistics-status-tag rp-logistics-status-tag--${data.status}` },
    i18n.t(`logistics.status.${data.status}`)
  );
  leftPart.appendChild(statusTag);
  header.appendChild(leftPart);

  const trackingPart = el('div', { class: 'rp-logistics-tracking' });
  const trackingText = el('span', { class: 'rp-info-value--mono' }, data.trackingNo);
  trackingPart.appendChild(trackingText);

  const copyBtn = el(
    'button',
    {
      class: 'rp-btn rp-btn--default rp-btn--sm',
      type: 'button'
    },
    i18n.t('logistics.copyTrackingNo')
  );
  copyBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    eventManager.emitClick('copyTrackingNo', orderId, data.trackingNo);
    const ok = await copyToClipboard(data.trackingNo);
    if (ok) {
      showToast(i18n.t('common.copied'), 'success');
      eventManager.emitCopyTrackingNo(orderId, data.trackingNo);
    } else {
      showToast(i18n.t('error.network'), 'error');
    }
  });
  trackingPart.appendChild(copyBtn);
  header.appendChild(trackingPart);

  box.appendChild(header);

  if (data.events.length === 0) {
    const empty = el('div', { class: 'rp-error-msg' }, i18n.t('logistics.noTracking'));
    box.appendChild(empty);
    return box;
  }

  const listEl = el('ul', { class: 'rp-logistics-list' });

  const events = [...data.events].reverse();

  const renderList = () => {
    listEl.innerHTML = '';
    const visibleEvents = showAll ? events : events.slice(0, INITIAL_VISIBLE_COUNT);

    visibleEvents.forEach((event, index) => {
      const li = el('li', {
        class: classNames('rp-logistics-item', {
          'rp-logistics-item--latest': index === 0
        })
      });

      const dot = el('div', { class: 'rp-logistics-dot' });
      li.appendChild(dot);

      const time = el('div', { class: 'rp-logistics-time' }, i18n.formatDate(event.time));
      li.appendChild(time);

      const desc = el('div', { class: 'rp-logistics-desc' });
      if (event.status) {
        const statusEl = el('strong', {}, event.status + '：');
        desc.appendChild(statusEl);
      }
      desc.appendChild(document.createTextNode(event.description));
      li.appendChild(desc);

      if (event.location) {
        const loc = el('div', { class: 'rp-logistics-location' }, event.location);
        li.appendChild(loc);
      }

      listEl.appendChild(li);
    });
  };

  renderList();
  box.appendChild(listEl);

  if (events.length > INITIAL_VISIBLE_COUNT) {
    const toggleBtn = el(
      'button',
      {
        class: 'rp-logistics-toggle',
        type: 'button'
      },
      showAll ? i18n.t('logistics.viewLess') : i18n.t('logistics.viewMore')
    );
    toggleBtn.addEventListener('click', () => {
      showAll = !showAll;
      toggleBtn.textContent = showAll ? i18n.t('logistics.viewLess') : i18n.t('logistics.viewMore');
      eventManager.emitClick(showAll ? 'expandLogistics' : 'collapseLogistics', orderId);
      renderList();
    });
    box.appendChild(toggleBtn);
  }

  return box;
}
