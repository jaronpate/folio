<script setup lang="ts">
const props = withDefaults(
    defineProps<{
        images?: Array<{ src: string; alt?: string }> | null;
        decorative?: boolean;
    }>(),
    {
        decorative: false,
    },
);

const frames = computed(() => props.images ?? []);
</script>

<template>
    <div v-if="frames.length" class="carousel">
        <figure
            v-for="image in frames"
            :key="image.src"
            class="carousel__frame"
        >
            <img :src="image.src" :alt="decorative ? '' : (image.alt ?? '')" />
        </figure>
    </div>
</template>

<style scoped>
.carousel {
    display: flex;
    gap: 0.85rem;
    margin: 1.15rem 0 0;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
}

.carousel::-webkit-scrollbar {
    display: none;
}

.carousel__frame {
    position: relative;
    flex: 0 0 86%;
    height: 24rem;
    margin: 0;
    overflow: hidden;
    scroll-snap-align: start;
    border: 1px solid var(--hairline);
    border-radius: 10px;
    background: var(--bg-secondary);
}

.carousel__frame img {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
    border-radius: 0;
    background: transparent;
}

@media (max-width: 640px) {
    .carousel__frame {
        flex-basis: 88%;
        height: 18rem;
    }
}
</style>
