import { forcedFontBootScript } from './fonts';

export const BG_THEMES = [
    { id: 'dusk', label: 'Dusk' },
    { id: 'paper', label: 'Paper' },
    { id: 'navy', label: 'Navy' },
    // Disabled for now, I don't like them as much
    // { id: 'midnight', label: 'Midnight' },
    // { id: 'indigo', label: 'Indigo' },
    // { id: 'slate', label: 'Slate' },
    // { id: 'ink', label: 'Ink' },
    // { id: 'storm', label: 'Storm' },
    // { id: 'pine', label: 'Pine' },
    // { id: 'wine', label: 'Wine' },
    // { id: 'cocoa', label: 'Cocoa' },
] as const;

export type BgThemeId = (typeof BG_THEMES)[number]['id'];

export const DEFAULT_BG_THEME: BgThemeId = 'dusk';
export const BG_THEME_STORAGE_KEY = 'bg-theme';
/** Same key as `@nuxtjs/color-mode` (`nuxt.config` `storageKey`). */
export const COLOR_MODE_STORAGE_KEY = 'color-mode';
/** Set on `<html>` when a page forces a theme, so the boot script can paint it. */
export const FORCED_THEME_ATTR = 'data-forced-theme';

/** Default skin when only light/dark is known. */
export const DEFAULT_THEME_FOR_MODE = {
    light: 'paper',
    dark: 'dusk',
} as const satisfies Record<'light' | 'dark', BgThemeId>;

export function isBgThemeId(
    value: string | null | undefined,
): value is BgThemeId {
    return BG_THEMES.some((theme) => theme.id === value);
}

/** Paper is the only light theme. Every other theme is dark. */
export function colorModeForTheme(theme: BgThemeId): 'light' | 'dark' {
    switch (theme) {
        case 'paper':
            return 'light';
        case 'dusk':
        case 'navy':
            return 'dark';
        default: {
            const unhandled: never = theme;
            return unhandled;
        }
    }
}

/** Map Nuxt color-mode to the default theme for that mode. */
export function themeForColorMode(
    mode: string | null | undefined,
): BgThemeId {
    switch (mode) {
        case 'light':
            return DEFAULT_THEME_FOR_MODE.light;
        case 'dark':
            return DEFAULT_THEME_FOR_MODE.dark;
        default:
            return DEFAULT_BG_THEME;
    }
}

/**
 * Forced page theme wins, then an explicit saved theme, then color-mode's
 * default skin, then dusk.
 */
export function resolveBgTheme(
    forced: string | null | undefined,
    saved: string | null | undefined,
    colorMode?: string | null | undefined,
): BgThemeId {
    if (isBgThemeId(forced)) return forced;
    if (isBgThemeId(saved)) return saved;
    return themeForColorMode(colorMode);
}

/**
 * Blocking head script. Mirrors `resolveBgTheme` so the first paint matches
 * the theme Vue applies after hydration.
 *
 * When a saved or forced theme wins, mirrors its light/dark into `color-mode`
 * so Nuxt's later boot script cannot disagree. When the theme is derived from
 * color-mode, leave that key alone.
 */
export function bgThemeBootScript(): string {
    const ids = BG_THEMES.map((theme) => theme.id);
    const light = ids.filter((id) => colorModeForTheme(id) === 'light');
    const fallbackMode =
        colorModeForTheme(DEFAULT_BG_THEME) === 'light'
            ? 'light-mode'
            : 'dark-mode';
    const defaultLight = DEFAULT_THEME_FOR_MODE.light;
    const defaultDark = DEFAULT_THEME_FOR_MODE.dark;

    return `(function(){try{var allowed=${JSON.stringify(Object.fromEntries(ids.map((id) => [id, 1])))};var light=${JSON.stringify(light)};var themes=${JSON.stringify(ids)};var root=document.documentElement;var forced=root.getAttribute(${JSON.stringify(FORCED_THEME_ATTR)});var saved=localStorage.getItem(${JSON.stringify(BG_THEME_STORAGE_KEY)});var mode=localStorage.getItem(${JSON.stringify(COLOR_MODE_STORAGE_KEY)});var mirror=false;var t;if(forced&&allowed[forced]){t=forced;mirror=true;}else if(saved&&allowed[saved]){t=saved;mirror=true;}else if(mode==='light'){t=${JSON.stringify(defaultLight)};}else if(mode==='dark'){t=${JSON.stringify(defaultDark)};}else{t=${JSON.stringify(DEFAULT_BG_THEME)};}var m=light.indexOf(t)!==-1?'light-mode':'dark-mode';if(mirror){localStorage.setItem(${JSON.stringify(COLOR_MODE_STORAGE_KEY)},m==='light-mode'?'light':'dark');}root.classList.remove('light-mode','dark-mode');for(var i=0;i<themes.length;i++){root.classList.remove('theme-'+themes[i]);}root.classList.add('theme-'+t,m,'is-loading');}catch(e){document.documentElement.classList.add(${JSON.stringify(`theme-${DEFAULT_BG_THEME}`)},${JSON.stringify(fallbackMode)},'is-loading');}${forcedFontBootScript()}setTimeout(function(){document.documentElement.classList.remove('is-loading')},4000);})();`;
}
