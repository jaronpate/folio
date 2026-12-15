<script setup lang="ts">
import { contentDateAttr, formatContentDate } from '~/utils/dates';

const props = withDefaults(
    defineProps<{
        pages: Array<{
            path: string;
            title: string;
            date: string;
        }>;
        base?: string;
        /** Report the story under the pointer so the page can swap its banner. */
        bannerHover?: boolean;
    }>(),
    { base: '/writing', bannerHover: false },
);

const emit = defineEmits<{
    hover: [path: string | null];
}>();

function onEnter(path: string) {
    if (!props.bannerHover) return;
    emit('hover', path);
}

function onLeaveList() {
    if (!props.bannerHover) return;
    emit('hover', null);
}

function onFocusIn(event: FocusEvent) {
    if (!props.bannerHover) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const path = target.closest<HTMLElement>('[data-path]')?.dataset.path;
    if (path) emit('hover', path);
}

function onFocusOut(event: FocusEvent) {
    if (!props.bannerHover) return;
    const current = event.currentTarget;
    const next = event.relatedTarget;
    if (
        current instanceof Node &&
        next instanceof Node &&
        current.contains(next)
    ) {
        return;
    }
    emit('hover', null);
}
</script>

<template>
    <div
        v-if="pages.length"
        @mouseleave="onLeaveList"
        @focusin="onFocusIn"
        @focusout="onFocusOut"
    >
        <NuxtLink
            v-for="page in pages"
            :key="page.path"
            :data-path="page.path"
            :to="base + page.path"
            class="listing"
            @mouseenter="onEnter(page.path)"
        >
            <span class="listing__title">{{ page.title }}</span>
            <time :datetime="contentDateAttr(page.date)">{{
                formatContentDate(page.date)
            }}</time>
        </NuxtLink>
    </div>
    <p v-else class="empty-state">No thoughts...head empty</p>
</template>

<style scoped>
.listing {
    display: flex;
    align-items: baseline;
    gap: 1.25rem;
    padding: 0.72rem 0;
    border-top: 1px solid var(--hairline);
    text-decoration: none;
    color: inherit;
}

.listing:first-child {
    border-top: none;
}

.listing:hover {
    text-decoration: none;
}

.listing__title {
    min-width: 0;
    color: var(--text);
    transition: color 0.15s ease;
}

.listing:hover .listing__title {
    color: var(--accent);
}

.listing time {
    flex-shrink: 0;
    margin-left: auto;
    font-family: var(--font-plain);
    font-size: 0.8125rem;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
    white-space: nowrap;
}

.empty-state {
    margin: 0;
    color: var(--muted);
}

@media (prefers-reduced-motion: reduce) {
    .listing__title {
        transition: none;
    }
}

@media (max-width: 640px) {
    .listing {
        align-items: flex-start;
        flex-direction: column;
        gap: 0.2rem;
    }

    .listing time {
        margin-left: 0;
    }
}
</style>
