<script setup lang="ts">
import {
    DEFAULT_DESCRIPTION,
    DEFAULT_IMAGE,
    DEFAULT_TITLE,
    SITE_URL,
    personId,
    personSchema,
    websiteId,
} from '~/utils/site';

const webpageId = `${SITE_URL}/#homepage`;

useSeoMeta({
    title: DEFAULT_TITLE,
    ogTitle: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    ogDescription: DEFAULT_DESCRIPTION,
    ogUrl: SITE_URL,
    ogType: 'profile',
    ogImage: DEFAULT_IMAGE,
    ogImageAlt: DEFAULT_TITLE,
    twitterCard: 'summary',
    twitterTitle: DEFAULT_TITLE,
    twitterDescription: DEFAULT_DESCRIPTION,
    twitterImage: DEFAULT_IMAGE,
});

useHead({
    link: [{ rel: 'canonical', href: SITE_URL }],
});

const selectedWorks = [
    {
        title: 'Edlink',
        description: `\
I've built many things I'm proud of at Edlink. Notably, the internal billing platform we use for our ~150 clients, a file ingestion engine that imports CSVs arbitrary format, client-embedded UI widgets, user onboarding flows, and a secure sandbox for running untrusted code with a live preview.

These days I lead some of our greenfield projects. I still get to write plenty of code though, which is how I like it.`,
        link: 'https://ed.link',
        images: [
            // {
            //     src: '/work/edlink/embedded-onboarding.gif',
            //     alt: 'Embedded Onboarding',
            // },
            // {
            //     src: '/work/edlink/authentication-widget.gif',
            //     alt: 'Auth Widget',
            // },
            // {
            //     src: '/work/edlink/integration-sharing-rules-widget.png',
            //     alt: 'Data Sharing Editor Widget',
            // },
            // {
            //     src: '/work/edlink/billing-overview.png',
            //     alt: 'Billing Overview',
            // },
            // {
            //     src: '/work/edlink/invoice-sheet.png',
            //     alt: 'Invoice View',
            // },
            // {
            //     src: '/work/edlink/add-payment-method.png',
            //     alt: 'Add Payment Method',
            // },
            // {
            //     src: '/work/edlink/onboarding-select-provider.png',
            //     alt: 'Provider Selection',
            // },
            // {
            //     src: '/work/edlink/getting-started.png',
            //     alt: 'First time setup',
            // },
            // {
            //     src: '/work/edlink/onboarding-edit-source.png',
            //     alt: 'Source Creation',
            // },
            // {
            //     src: '/work/edlink/onboarding-start.png',
            //     alt: 'Onboarding Start',
            // },
            // {
            //     src: '/work/edlink/custom-code-editor.png',
            //     alt: 'Custom Code Editor',
            // },
            // {
            //     src: '/work/edlink/edit-licensing-rules.png',
            //     alt: 'Licensing Editor',
            // },
            // {
            //     src: '/work/edlink/materialization-preview.png',
            //     alt: 'Pending Data Change Preview',
            // },
        ],
    },
];

const projects = [
    {
        title: 'Unicord',
        // href: 'https://unicord.hat.fish/',
        href: '/projects/unicord',
        description: 'Discord bot SDK inspired by webserver architecture.',
    },
    {
        title: 'Mystwright',
        href: 'https://mystwright.com/',
        description:
            'An AI-driven mystery detective game. Generate, investigate, solve.',
    },
    {
        title: 'Rift Buddy',
        href: 'https://github.com/jaronpate/rift-buddy',
        description:
            'Save, edit, and hot-swap rune pages alongside League of Legends.',
    },
];

useHead({
    script: [
        {
            key: 'json-ld-homepage',
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@graph': [
                    {
                        '@type': 'ProfilePage',
                        '@id': webpageId,
                        url: SITE_URL,
                        name: DEFAULT_TITLE,
                        description: DEFAULT_DESCRIPTION,
                        inLanguage: 'en-US',
                        isPartOf: { '@id': websiteId },
                        about: { '@id': personId },
                        // Google requires mainEntity to be an inline Person with name —
                        // a bare @id reference fails Rich Results validation.
                        mainEntity: personSchema(),
                        primaryImageOfPage: {
                            '@type': 'ImageObject',
                            url: DEFAULT_IMAGE,
                        },
                    },
                    {
                        '@type': 'ItemList',
                        '@id': `${webpageId}#selected-work`,
                        name: 'Selected work',
                        itemListElement: selectedWorks.map((work, index) => ({
                            '@type': 'ListItem',
                            position: index + 1,
                            item: {
                                '@type': 'CreativeWork',
                                name: work.title,
                                description: work.description,
                                url: work.link,
                                creator: { '@id': personId },
                            },
                        })),
                    },
                    {
                        '@type': 'ItemList',
                        '@id': `${webpageId}#projects`,
                        name: 'Projects',
                        itemListElement: projects.map((project, index) => ({
                            '@type': 'ListItem',
                            position: index + 1,
                            item: {
                                '@type': 'CreativeWork',
                                name: project.title,
                                description: project.description,
                                url: project.href,
                                author: { '@id': personId },
                            },
                        })),
                    },
                ],
            }),
        },
    ],
});
</script>

<template>
    <NuxtLayout name="main" :home="true">
        <article>
            <p>
                I left school and moved to Austin in 2022 to write code full
                time. Four years later I couldn't be happier. It's one of the
                best and most life changing decisions I've ever made. I've
                learned a lot since then and am <em>still</em> looking for more
                challenges.
            </p>
            <p>
                These days I lead some greenfield projects at
                <a href="https://ed.link">Edlink</a>. There are also several
                core systems I have built and maintain such as our billing
                system.
            </p>
            <p>
                In a time where code is cheap I pride myself in taste and
                execution. The best sticking point (in my limited opinion so
                far) is the way using your product <em>feels</em>. So I want
                everything we make to simply <em>feel</em> the best to use.
            </p>
            <p>
                If you want to connect
                <a href="mailto:yo@jp.wtf">hit me up</a> — we'll grab a coffee
                or beer if you're in Austin!
            </p>

            <h2>Things I've made</h2>
            <div class="works">
                <NuxtLink
                    v-for="project in projects"
                    :key="project.href"
                    :to="project.href"
                    :external="project.href.startsWith('http')"
                    :target="
                        project.href.startsWith('http') ? '_blank' : undefined
                    "
                    :rel="
                        project.href.startsWith('http') ? 'noopener' : undefined
                    "
                    class="work"
                >
                    <span class="work__name">
                        {{ project.title }}
                        <span
                            v-if="project.href.startsWith('http')"
                            class="work__ext"
                            aria-hidden="true"
                            >↗</span
                        >
                    </span>
                    <span class="work__line">{{ project.description }}</span>
                </NuxtLink>
            </div>
        </article>
    </NuxtLayout>
</template>

<style scoped>
.works {
    margin-top: 0.15rem;
}

.work {
    display: block;
    padding: 0.9rem 0;
    border-top: 1px solid var(--hairline);
    color: inherit;
    text-decoration: none;
}

.work:first-child {
    border-top: none;
}

.work:hover {
    text-decoration: none;
}

.work__name {
    display: block;
    color: var(--text);
    font-weight: var(--heading-weight);
    letter-spacing: -0.015em;
    transition: color 0.15s ease;
}

.work:hover .work__name {
    color: var(--accent);
}

.work__ext {
    color: var(--muted);
    font-size: 0.8em;
    font-weight: 400;
}

.work__line {
    display: block;
    margin-top: 0.2rem;
    color: var(--muted);
    font-size: 0.95rem;
    line-height: 1.45;
}

@media (prefers-reduced-motion: reduce) {
    .work__name {
        transition: none;
    }
}
</style>
