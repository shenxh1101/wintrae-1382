import { i18n } from '../i18n';
import type { Locale } from '../types';
import { eventManager } from '../event';
import { el, classNames } from '../utils';

interface LangSwitcherOptions {
  locales?: Locale[];
  onChange?: (locale: Locale) => void;
}

const ALL_LOCALES: Locale[] = ['zh-CN', 'en-US', 'ja-JP'];

export function createLangSwitcher(options: LangSwitcherOptions = {}): HTMLElement {
  const { locales = ALL_LOCALES, onChange } = options;

  const switcher = el('div', { class: 'rp-lang-switcher' });

  locales.forEach((locale) => {
    const isActive = i18n.getLocale() === locale;
    const btn = el(
      'button',
      {
        class: classNames('rp-lang-btn', { 'rp-lang-btn--active': isActive }),
        type: 'button'
      },
      i18n.t(`lang.${locale}`)
    );

    btn.addEventListener('click', () => {
      if (i18n.getLocale() === locale) return;
      i18n.setLocale(locale);
      eventManager.emitChangeLanguage(locale);
      onChange?.(locale);

      switcher.querySelectorAll('.rp-lang-btn').forEach((b) => {
        b.classList.remove('rp-lang-btn--active');
        (b as HTMLButtonElement).textContent = i18n.t(`lang.${(b as HTMLButtonElement).dataset.locale || locale}`);
      });
      btn.classList.add('rp-lang-btn--active');
      btn.textContent = i18n.t(`lang.${locale}`);
    });

    (btn as HTMLButtonElement).dataset.locale = locale;
    switcher.appendChild(btn);
  });

  return switcher;
}
