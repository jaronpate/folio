import { describe, expect, test } from 'bun:test';
import { BODY_FONTS, FORCED_FONT_ATTR } from '../app/utils/fonts.ts';
import {
    BG_THEME_STORAGE_KEY,
    BG_THEMES,
    COLOR_MODE_STORAGE_KEY,
    DEFAULT_BG_THEME,
    DEFAULT_THEME_FOR_MODE,
    FORCED_THEME_ATTR,
    bgThemeBootScript,
    colorModeForTheme,
    resolveBgTheme,
    themeForColorMode,
    type BgThemeId,
} from '../app/utils/themes.ts';

const script = bgThemeBootScript();

function runBootScript(options: {
    forced?: string | null;
    forcedFont?: string | null;
    saved?: string | null;
    colorMode?: string | null;
    initialClasses?: string[];
}) {
    const classes = new Set(options.initialClasses ?? []);
    const storage = new Map<string, string>();
    if (options.saved != null) {
        storage.set(BG_THEME_STORAGE_KEY, options.saved);
    }
    if (options.colorMode != null) {
        storage.set(COLOR_MODE_STORAGE_KEY, options.colorMode);
    }
    const writes: Array<[string, string]> = [];
    const document = {
        documentElement: {
            getAttribute(name: string) {
                if (name === FORCED_THEME_ATTR) return options.forced ?? null;
                if (name === FORCED_FONT_ATTR) return options.forcedFont ?? null;
                return null;
            },
            classList: {
                add(...names: string[]) {
                    for (const name of names) classes.add(name);
                },
                remove(...names: string[]) {
                    for (const name of names) classes.delete(name);
                },
            },
        },
    };
    const localStorage = {
        getItem(key: string) {
            return storage.get(key) ?? null;
        },
        setItem(key: string, value: string) {
            writes.push([key, value]);
            storage.set(key, value);
        },
    };
    const runner = new Function(
        'document',
        'localStorage',
        'setTimeout',
        script,
    );
    runner(document, localStorage, () => 0);
    return { classes, writes, storage };
}

describe('themeForColorMode', () => {
    test('maps light and dark to default skins', () => {
        expect(themeForColorMode('light')).toBe(DEFAULT_THEME_FOR_MODE.light);
        expect(themeForColorMode('dark')).toBe(DEFAULT_THEME_FOR_MODE.dark);
    });

    test('falls back to dusk for missing or unknown modes', () => {
        expect(themeForColorMode(null)).toBe(DEFAULT_BG_THEME);
        expect(themeForColorMode(undefined)).toBe(DEFAULT_BG_THEME);
        expect(themeForColorMode('system')).toBe(DEFAULT_BG_THEME);
        expect(themeForColorMode('nope')).toBe(DEFAULT_BG_THEME);
    });
});

describe('resolveBgTheme', () => {
    test('prefers a forced theme over saved and color-mode', () => {
        expect(resolveBgTheme('paper', 'navy', 'dark')).toBe('paper');
    });

    test('uses the saved theme over color-mode', () => {
        expect(resolveBgTheme(null, 'navy', 'light')).toBe('navy');
        expect(resolveBgTheme(undefined, 'dusk', 'light')).toBe('dusk');
    });

    test('uses color-mode when nothing is forced or saved', () => {
        expect(resolveBgTheme(null, null, 'light')).toBe('paper');
        expect(resolveBgTheme(undefined, undefined, 'dark')).toBe('dusk');
    });

    test('falls back to dusk when color-mode is missing', () => {
        expect(resolveBgTheme(null, null, null)).toBe(DEFAULT_BG_THEME);
        expect(resolveBgTheme('nope', 'also-nope', 'system')).toBe(
            DEFAULT_BG_THEME,
        );
    });

    test('ignores unknown ids and keeps a valid saved theme', () => {
        expect(resolveBgTheme('storm', 'navy', 'light')).toBe('navy');
    });
});

describe('colorModeForTheme', () => {
    test('paper is light and every other theme is dark', () => {
        for (const theme of BG_THEMES) {
            expect(colorModeForTheme(theme.id)).toBe(
                theme.id === 'paper' ? 'light' : 'dark',
            );
        }
    });
});

describe('bgThemeBootScript', () => {
    const forcedValues = [null, '', 'paper', 'navy', 'storm'] as const;
    const savedValues = [null, '', 'dusk', 'ink', 'nope'] as const;
    const colorModeValues = [null, '', 'light', 'dark', 'system'] as const;

    test('matches resolveBgTheme across forced, saved, and color-mode', () => {
        for (const forced of forcedValues) {
            for (const saved of savedValues) {
                for (const colorMode of colorModeValues) {
                    const expected = resolveBgTheme(forced, saved, colorMode);
                    const { classes } = runBootScript({
                        forced,
                        saved,
                        colorMode,
                        initialClasses: [
                            'theme-navy',
                            'light-mode',
                            'dark-mode',
                            'is-loading',
                        ],
                    });
                    expect(classes.has(`theme-${expected}`)).toBe(true);
                    expect(
                        classes.has(
                            colorModeForTheme(expected) === 'light'
                                ? 'light-mode'
                                : 'dark-mode',
                        ),
                    ).toBe(true);
                    expect(
                        classes.has(
                            colorModeForTheme(expected) === 'light'
                                ? 'dark-mode'
                                : 'light-mode',
                        ),
                    ).toBe(false);
                    for (const theme of BG_THEMES) {
                        if (theme.id === expected) continue;
                        expect(classes.has(`theme-${theme.id}`)).toBe(false);
                    }
                }
            }
        }
    });

    test('mirrors color-mode when a saved or forced theme wins', () => {
        const savedRun = runBootScript({
            saved: 'navy' satisfies BgThemeId,
            colorMode: 'light',
        });
        expect(savedRun.writes).toEqual([[COLOR_MODE_STORAGE_KEY, 'dark']]);
        expect(savedRun.storage.get(COLOR_MODE_STORAGE_KEY)).toBe('dark');

        const forcedRun = runBootScript({
            forced: 'paper',
            saved: 'navy',
            colorMode: 'dark',
        });
        expect(forcedRun.writes).toEqual([[COLOR_MODE_STORAGE_KEY, 'light']]);
        expect(forcedRun.storage.get(COLOR_MODE_STORAGE_KEY)).toBe('light');
    });

    test('does not overwrite color-mode when deriving from it', () => {
        const lightRun = runBootScript({ colorMode: 'light' });
        expect(lightRun.writes).toEqual([]);
        expect(lightRun.storage.get(COLOR_MODE_STORAGE_KEY)).toBe('light');
        expect(lightRun.classes.has('theme-paper')).toBe(true);
        expect(lightRun.classes.has('light-mode')).toBe(true);

        const darkRun = runBootScript({ colorMode: 'dark' });
        expect(darkRun.writes).toEqual([]);
        expect(darkRun.classes.has('theme-dusk')).toBe(true);
        expect(darkRun.classes.has('dark-mode')).toBe(true);

        const emptyRun = runBootScript({});
        expect(emptyRun.writes).toEqual([]);
        expect(emptyRun.classes.has('theme-dusk')).toBe(true);
        expect(emptyRun.classes.has('dark-mode')).toBe(true);
    });

    test('clears font classes when nothing is forced', () => {
        const { classes } = runBootScript({
            saved: 'dusk' satisfies BgThemeId,
            initialClasses: ['font-plantin', 'theme-dusk'],
        });
        expect([...classes].some((name) => name.startsWith('font-'))).toBe(
            false,
        );
        expect(classes.has('theme-dusk')).toBe(true);
        expect(script.includes('body-font')).toBe(false);
    });

    test('adds only the forced font class', () => {
        const { classes } = runBootScript({
            forced: 'navy',
            forcedFont: 'plantin',
            saved: 'dusk',
            initialClasses: ['font-suisse', 'theme-dusk'],
        });
        expect(classes.has('font-plantin')).toBe(true);
        expect(classes.has('theme-navy')).toBe(true);
        for (const font of BODY_FONTS) {
            expect(classes.has(`font-${font.id}`)).toBe(font.id === 'plantin');
        }
    });

    test('ignores an unknown forced font', () => {
        const { classes } = runBootScript({
            forcedFont: 'comic-sans',
            initialClasses: ['font-sohne'],
        });
        expect([...classes].some((name) => name.startsWith('font-'))).toBe(
            false,
        );
    });
});
