<script setup lang="ts">
import { bannerAlignOf, type HeroBannerSlide } from '~/utils/banner';
import { applyForcedFont, FORCED_FONT_ATTR, isBodyFontId } from '~/utils/fonts';
import { DEFAULT_DESCRIPTION } from '~/utils/site';
import { FORCED_THEME_ATTR, isBgThemeId } from '~/utils/themes';

const props = withDefaults(
    defineProps<{
        title?: string;
        description?: string;
        /** Keep the home header until this page unmounts. */
        home?: boolean;
        /** Theme for this page. Does not replace the visitor's saved theme. */
        forcedTheme?: string | null;
        /** Font for this page. Other pages keep the site font. */
        forcedFont?: string | null;
        /** Wide image above the page body. */
        banner?: string | null;
        /** Crop of the banner. Defaults to center. */
        bannerAlign?: string | null;
        /**
         * Header images that crossfade. The first slide is shown until
         * `activeBannerId` points at another loaded slide.
         */
        banners?: HeroBannerSlide[] | null;
        /** Slide id to fade in. Empty keeps the first slide. */
        activeBannerId?: string | null;
    }>(),
    {
        title: '',
        description: '',
        home: false,
        forcedTheme: null,
        forcedFont: null,
        banner: null,
        bannerAlign: null,
        banners: null,
        activeBannerId: null,
    },
);

const isHome = computed(() => props.home);
const showTitle = computed(() => !isHome.value && Boolean(props.title.trim()));

const bannerSlides = computed(() =>
    (props.banners ?? []).filter((slide) => slide.src.trim()),
);

const singleBanner = computed(() => props.banner?.trim() ?? '');

const { setForcedTheme } = useBgTheme();

const forcedThemeId = computed(() =>
    isBgThemeId(props.forcedTheme) ? props.forcedTheme : null,
);

const forcedFontId = computed(() =>
    isBodyFontId(props.forcedFont) ? props.forcedFont : null,
);

watch(forcedThemeId, (value) => setForcedTheme(value), { immediate: true });
watch(
    forcedFontId,
    (value) => {
        if (!import.meta.client) return;
        applyForcedFont(document.documentElement, value);
    },
    { immediate: true },
);

useHead({
    htmlAttrs: {
        [FORCED_THEME_ATTR]: computed(() => forcedThemeId.value ?? undefined),
        [FORCED_FONT_ATTR]: computed(() => forcedFontId.value ?? undefined),
    },
});
</script>

<template>
    <div class="site" :class="{ 'site--home': isHome }">
        <header class="mast">
            <div class="mast__inner">
                <div class="mast__bar">
                    <h1 v-if="isHome" class="wordmark">@jaronp</h1>
                    <NuxtLink v-else to="/" class="wordmark">@jaronp</NuxtLink>
                    <div class="mast__space"></div>
                    <nav class="site-nav" aria-label="Pages">
                        <NuxtLink to="/writing">Writing</NuxtLink>
                        <NuxtLink to="/projects">Projects</NuxtLink>
                        <NuxtLink to="/dnd">BROindor</NuxtLink>
                    </nav>
                </div>
            </div>
        </header>

        <p v-if="isHome" class="mast__line">
            {{ DEFAULT_DESCRIPTION }}
        </p>
        <ThemePicker v-if="isHome" />

        <div class="page">
            <header v-if="showTitle" class="page-head">
                <h1 class="page-title">{{ title }}</h1>
                <p v-if="description" class="page-dek">{{ description }}</p>
            </header>

            <div v-if="bannerSlides.length" class="plate">
                <HeroBannerStack
                    :banners="bannerSlides"
                    :active-id="activeBannerId"
                />
            </div>
            <div v-else-if="singleBanner" class="plate">
                <img
                    class="plate__img"
                    :src="singleBanner"
                    alt=""
                    :style="{ objectPosition: bannerAlignOf(bannerAlign) }"
                />
            </div>

            <div class="page-body">
                <slot />
            </div>
        </div>

        <footer class="site-footer">
            <div class="site-footer__inner">
                <a href="mailto:yo@jp.wtf">yo@jp.wtf</a>
                <a
                    href="https://github.com/jaronpate"
                    target="_blank"
                    rel="noopener"
                    >GitHub</a
                >
                <span class="site-footer__space"></span>
                <span>Austin, TX</span>
            </div>
        </footer>
    </div>
</template>

<style scoped>
.site {
    width: 100%;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.mast {
    font-family: var(--font-plain);
    padding-top: 1.4rem;
}

.mast__inner,
.page-head,
.site-footer__inner {
    width: var(--col);
    margin-left: var(--col-left);
    margin-right: auto;
}

.mast__bar {
    display: flex;
    align-items: center;
    gap: 0.75rem 1.5rem;
}

.mast__space {
    flex: 1;
    min-width: 1rem;
}

.wordmark {
    margin: 0;
    color: var(--text);
    font-family: var(--font-plain);
    font-size: 0.975rem;
    font-weight: var(--heading-weight);
    letter-spacing: -0.02em;
    line-height: 1.2;
    text-decoration: none;
}

a.wordmark:hover {
    color: var(--text);
    text-decoration: none;
    opacity: 0.55;
}

.mast__line {
    width: var(--col);
    margin: 0.85rem 0 0 var(--col-left);
    color: var(--muted);
    font-family: var(--font-plain);
    font-size: 1.05rem;
    font-weight: var(--body-weight);
    line-height: 1.45;
    text-align: left;
}

.site-nav {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: flex-end;
    gap: 0.35rem 1.15rem;
    font-size: 0.9375rem;
}

.site-nav a {
    color: var(--muted);
    text-decoration: none;
}

.site-nav a:hover,
.site-nav a.router-link-active {
    color: var(--text);
    text-decoration: none;
}

.page {
    flex: none;
}

.page-head {
    margin-top: 3.6rem;
    margin-bottom: 1.85rem;
}

.page-head:has(+ .plate) {
    margin-bottom: 1.2rem;
}

.page-title {
    margin: 0;
    font-family: var(--font);
    font-size: clamp(1.65rem, 3vw, 2.05rem);
    font-weight: var(--heading-weight);
    letter-spacing: -0.03em;
    line-height: 1.15;
}

.page-dek {
    margin: 0.5rem 0 0;
    max-width: 36rem;
    color: var(--muted);
    font-family: var(--font-plain);
    font-size: 1.02rem;
    font-weight: var(--body-weight);
    line-height: 1.5;
}

html.font-plantin .page-title {
    letter-spacing: -0.015em;
}

.plate {
    position: relative;
    width: min(48rem, calc(100vw - var(--page-pad) * 2));
    margin: 2.25rem 0 0 var(--col-left);
    aspect-ratio: 2 / 1;
    overflow: hidden;
    border-radius: 10px;
    background: var(--bg-secondary);
}

.page-head + .plate {
    margin-top: 0;
}

.plate__img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.page-body {
    padding-bottom: 1rem;
}

.site--home .page-body {
    padding-top: 1.5rem;
}

.plate + .page-body {
    padding-top: 1.75rem;
}

.site-footer {
    margin-top: 0;
}

.site-footer__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.75rem 1.25rem;
    padding: 4.25rem 0 1.75rem;
    color: var(--muted);
    font-family: var(--font-plain);
    font-size: 0.8125rem;
}

.site-footer a {
    color: var(--muted);
    text-decoration: none;
}

.site-footer a:hover {
    color: var(--text);
    text-decoration: none;
}

.site-footer__space {
    flex: 1;
}

@media (max-width: 640px) {
    .page-head {
        margin-top: 2.5rem;
    }

    .plate {
        aspect-ratio: 16 / 10;
        border-radius: 8px;
    }
}
</style>
