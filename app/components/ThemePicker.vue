<script setup lang="ts">
const { id: themeId, setTheme, themes } = useBgTheme();
</script>

<template>
    <div class="theme-picker" role="group" aria-label="Theme">
        <button
            v-for="theme in themes"
            :key="theme.id"
            type="button"
            class="theme-picker__option"
            :class="{ 'is-selected': themeId === theme.id }"
            :aria-pressed="themeId === theme.id"
            :aria-label="theme.label"
            @click="setTheme(theme.id)"
        >
            <span
                class="theme-picker__swatch"
                :class="`theme-${theme.id}`"
                aria-hidden="true"
            />
        </button>
    </div>
</template>

<style scoped>
.theme-picker {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    gap: 0.7rem;
    width: var(--col);
    margin: 1.65rem 0 0 var(--col-left);
}

.theme-picker__option {
    display: grid;
    place-items: center;
    width: 1.05rem;
    height: 1.05rem;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--text) 28%, transparent);
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
}

.theme-picker__option:hover {
    border-color: color-mix(in srgb, var(--text) 55%, transparent);
}

.theme-picker__option.is-selected {
    border-color: var(--accent);
}

.theme-picker__option:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 3px;
}

.theme-picker__swatch {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background: var(--bg);
}
</style>
