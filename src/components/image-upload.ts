import type { UploadedImage, UploadOptions } from '../types';
import { i18n } from '../i18n';
import { el, classNames, uid, validateImageFile, fileToDataURL } from '../utils';
import { eventManager } from '../event';
import { showToast } from './toast';

interface ImageUploadOptions {
  orderId: string;
  config: UploadOptions;
  value?: UploadedImage[];
  onChange?: (images: UploadedImage[]) => void;
}

const DEFAULT_CONFIG: Required<UploadOptions> = {
  maxCount: 9,
  maxSize: 5,
  accept: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  uploadHandler: async (file: File) => {
    const dataUrl = await fileToDataURL(file);
    return {
      id: uid('img'),
      url: dataUrl,
      name: file.name,
      size: file.size,
      type: file.type
    };
  }
};

export function createImageUpload(options: ImageUploadOptions): HTMLElement {
  const {
    orderId,
    config: userConfig,
    value = [],
    onChange
  } = options;

  const config: Required<UploadOptions> = { ...DEFAULT_CONFIG, ...userConfig };
  const images: UploadedImage[] = [...value];

  const container = el('div');

  const label = el('label', { class: 'rp-form-label' }, i18n.t('upload.title'));
  container.appendChild(label);

  const hint = el(
    'div',
    { class: 'rp-upload-hint' },
    i18n.t('upload.hint', { maxCount: config.maxCount }) +
      '，' +
      i18n.t('upload.maxSize', { maxSize: config.maxSize }) +
      '，' +
      i18n.t('upload.accept', { accept: config.accept.join(', ') })
  );
  container.appendChild(hint);

  const grid = el('div', { class: 'rp-upload-grid' });
  container.appendChild(grid);

  const input = el('input', {
    type: 'file',
    accept: config.accept.join(','),
    multiple: 'multiple',
    style: 'display: none;'
  }) as HTMLInputElement;
  container.appendChild(input);

  const renderGrid = () => {
    grid.innerHTML = '';

    images.forEach((img) => {
      const item = el('div', { class: 'rp-upload-item' });

      const imgEl = el('img', {
        src: img.url,
        class: 'rp-upload-img',
        alt: img.name || 'uploaded'
      }) as HTMLImageElement;
      item.appendChild(imgEl);

      const removeBtn = el(
        'button',
        {
          class: 'rp-upload-remove',
          type: 'button',
          title: i18n.t('upload.remove')
        },
        '×'
      );
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = images.findIndex((i) => i.id === img.id);
        if (idx > -1) {
          images.splice(idx, 1);
          eventManager.emitRemoveImage(orderId, img.id);
          renderGrid();
          onChange?.([...images]);
        }
      });
      item.appendChild(removeBtn);

      grid.appendChild(item);
    });

    if (images.length < config.maxCount) {
      const trigger = el(
        'div',
        {
          class: classNames('rp-upload-trigger', {
            'rp-upload-trigger--disabled': images.length >= config.maxCount
          }),
          title: i18n.t('upload.title')
        },
        [
          el('span', { class: 'rp-upload-trigger-icon' }, '+'),
          el('span', { class: 'rp-upload-trigger-text' }, i18n.t('upload.title'))
        ]
      );
      trigger.addEventListener('click', () => {
        input.value = '';
        input.click();
      });
      grid.appendChild(trigger);
    }
  };

  input.addEventListener('change', async () => {
    const files = Array.from(input.files || []);
    if (files.length === 0) return;

    const remaining = config.maxCount - images.length;
    if (files.length > remaining) {
      showToast(i18n.t('upload.tooMany', { maxCount: config.maxCount }), 'warning');
    }

    const filesToUpload = files.slice(0, remaining);

    for (const file of filesToUpload) {
      const validation = validateImageFile(file, config.accept, config.maxSize);
      if (!validation.valid) {
        showToast(validation.error || i18n.t('upload.failed'), 'error');
        continue;
      }

      const tmpId = uid('tmp');
      const tmpImg: UploadedImage = {
        id: tmpId,
        url: '',
        name: file.name,
        size: file.size,
        type: file.type
      };
      images.push(tmpImg);
      renderGrid();

      try {
        const uploaded = await config.uploadHandler(file);
        const idx = images.findIndex((i) => i.id === tmpId);
        if (idx > -1) {
          images[idx] = uploaded;
          eventManager.emitUploadImage(orderId, uploaded);
          renderGrid();
          onChange?.([...images]);
        }
      } catch (err) {
        const idx = images.findIndex((i) => i.id === tmpId);
        if (idx > -1) images.splice(idx, 1);
        showToast(i18n.t('upload.failed'), 'error');
        eventManager.emitError(orderId, err as Error, 'UPLOAD_FAILED');
        renderGrid();
      }
    }
  });

  renderGrid();
  return container;
}
