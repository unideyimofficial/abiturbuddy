import de from '../content/de.json';
import tr from '../content/tr.json';
import settings from '../settings.json';

export type Lang = 'de' | 'tr';
export const content = { de, tr } as const;
export { settings };

/** URL of each page per language. Legal pages exist only in German (legally binding version). */
export const routes = {
  home: { de: '/', tr: '/tr/' },
  mentor: { de: '/mentor-werden/', tr: '/tr/mentor-werden/' },
  impressum: { de: '/impressum/', tr: '/impressum/' },
  datenschutz: { de: '/datenschutz/', tr: '/datenschutz/' },
} as const;

export type RouteKey = keyof typeof routes;

/** Form endpoint, read at build time from the FORM_ENDPOINT environment variable. */
export const formEndpoint: string =
  (import.meta.env.FORM_ENDPOINT as string | undefined) ?? process.env.FORM_ENDPOINT ?? '';

/** Mentor cards are only shown when switched on AND real, complete entries exist. */
export const visibleMentors = settings.showMentors
  ? settings.mentors.filter((m) => m.name && m.studium && m.uni)
  : [];

export const isPlaceholder = (v: string) => /\[(PLATZHALTER|YER TUTUCU)/.test(v);
