<script setup lang="ts">
import {
    DEFAULT_IMAGE,
    SITE_NAME,
    SITE_URL,
    personId,
    websiteId,
} from '~/utils/site';
import {
    isExternalHref,
    projectEntryHref,
    sortProjects,
} from '~/utils/projects';

const { data: pages } = await useAsyncData('project-pages', async () => {
    const all = await queryCollection('projects').all();
    const visible = all.filter((page) => !page.hidden);
    return sortProjects(visible);
});

const projectsUrl = `${SITE_URL}/projects`;
const collectionId = `${projectsUrl}#collection`;
const listId = `${projectsUrl}#list`;
const pageTitle = 'Projects';
const pageDescription =
    "Things I've made which you may find of some interest.";

useSeoMeta({
    title: pageTitle,
    ogTitle: pageTitle,
    description: pageDescription,
    ogDescription: pageDescription,
    ogUrl: projectsUrl,
    ogType: 'website',
    ogImage: DEFAULT_IMAGE,
    ogImageAlt: pageTitle,
    twitterCard: 'summary',
    twitterTitle: pageTitle,
    twitterDescription: pageDescription,
    twitterImage: DEFAULT_IMAGE,
});

useHead({
    link: [{ rel: 'canonical', href: projectsUrl }],
    script: [
        {
            key: 'json-ld-projects',
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@graph': [
                    {
                        '@type': 'CollectionPage',
                        '@id': collectionId,
                        url: projectsUrl,
                        name: pageTitle,
                        description: pageDescription,
                        inLanguage: 'en-US',
                        isPartOf: { '@id': websiteId },
                        author: {
                            '@type': 'Person',
                            '@id': personId,
                            name: SITE_NAME,
                        },
                        mainEntity: { '@id': listId },
                        breadcrumb: { '@id': `${collectionId}#breadcrumb` },
                    },
                    {
                        '@type': 'ItemList',
                        '@id': listId,
                        name: 'Projects by Jaron Pate',
                        itemListElement: (pages.value ?? []).map(
                            (page, index) => {
                                const href = projectEntryHref(page);
                                const url = isExternalHref(href)
                                    ? href
                                    : `${SITE_URL}${href}`;
                                return {
                                    '@type': 'ListItem',
                                    position: index + 1,
                                    url,
                                    name: page.title,
                                };
                            },
                        ),
                    },
                    {
                        '@type': 'BreadcrumbList',
                        '@id': `${collectionId}#breadcrumb`,
                        itemListElement: [
                            {
                                '@type': 'ListItem',
                                position: 1,
                                name: 'Home',
                                item: SITE_URL,
                            },
                            {
                                '@type': 'ListItem',
                                position: 2,
                                name: pageTitle,
                                item: projectsUrl,
                            },
                        ],
                    },
                ],
            }),
        },
    ],
});
</script>

<template>
    <NuxtLayout
        name="main"
        :title="pageTitle"
        :description="pageDescription"
    >
        <article>
            <ProjectList :pages="pages ?? []" />
        </article>
    </NuxtLayout>
</template>
