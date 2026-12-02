import { defineConfig } from 'vitepress'
import llmstxt from 'vitepress-plugin-llms'

export default defineConfig({
  title: 'Anvil',
  description: 'Opinionated .NET & Akka.NET conventions — forged for humans and AI agents.',
  lang: 'en-US',

  head: [
    ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap' }],
    ['meta', { name: 'theme-color', content: '#e8a838' }],
  ],

  themeConfig: {
    logo: '/anvil.svg',
    siteTitle: 'Anvil',

    nav: [
      { text: 'Conventions', link: '/getting-started/project-scaffolding' },
      { text: 'Akka.NET', link: '/akka/actor-design' },
      {
        text: 'AI Integration',
        items: [
          { text: 'Overview', link: '/ai/overview' },
          { text: 'llms.txt', link: '/ai/llms-txt' },
          { text: 'CLAUDE.md', link: '/ai/claude-md' },
          { text: 'AKR', link: '/ai/akr' },
          { text: 'Slopwatch', link: '/ai/slopwatch' },
        ],
      },
    ],

    sidebar: {
      '/': [
        {
          text: 'Getting Started',
          items: [
            { text: 'Dev Environment', link: '/getting-started/dev-environment' },
            { text: 'Project Scaffolding', link: '/getting-started/project-scaffolding' },
            { text: 'Solution Structure', link: '/getting-started/solution-structure' },
          ],
        },
        {
          text: 'AI Integration',
          items: [
            { text: 'Overview', link: '/ai/overview' },
            { text: 'llms.txt', link: '/ai/llms-txt' },
            { text: 'CLAUDE.md', link: '/ai/claude-md' },
            { text: 'AKR', link: '/ai/akr' },
            { text: 'Slopwatch', link: '/ai/slopwatch' },
          ],
        },
        {
          text: 'C# Conventions',
          collapsed: false,
          items: [
            { text: 'Coding Standards', link: '/csharp/coding-standards' },
            { text: 'Async Patterns', link: '/csharp/async-patterns' },
            { text: 'Type Design', link: '/csharp/type-design' },
            { text: 'Enum Conventions', link: '/csharp/enum-conventions' },
          ],
        },
        {
          text: 'Akka.NET',
          collapsed: false,
          items: [
            { text: 'Actor Design', link: '/akka/actor-design' },
            { text: 'Messaging', link: '/akka/messaging' },
            { text: 'State Management', link: '/akka/state-management' },
            { text: 'Persistence', link: '/akka/persistence' },
            { text: 'Streams', link: '/akka/streams' },
            { text: 'Supervision', link: '/akka/supervision' },
            { text: 'Cluster', link: '/akka/cluster' },
            { text: 'Terp', link: '/terp/usage' },
          ],
        },
        {
          text: 'API Design',
          collapsed: true,
          items: [
            { text: 'Minimal API', link: '/api/minimal-api' },
            { text: 'Models & Mapping', link: '/api/models-and-mapping' },
          ],
        },
        {
          text: 'Testing',
          collapsed: true,
          items: [
            { text: 'Philosophy', link: '/testing/philosophy' },
            { text: 'Assertions', link: '/testing/assertions' },
            { text: 'Actor Testing', link: '/testing/actor-testing' },
            { text: 'Mutation Testing', link: '/testing/mutation-testing' },
            { text: 'Architecture Tests', link: '/testing/architecture-tests' },
          ],
        },
        {
          text: 'DI & Configuration',
          collapsed: true,
          items: [
            { text: 'Dependency Injection', link: '/config/dependency-injection' },
            { text: 'Options Pattern', link: '/config/options-pattern' },
          ],
        },
        {
          text: 'Observability',
          collapsed: true,
          items: [
            { text: 'Logging', link: '/observability/logging' },
            { text: 'Metrics', link: '/observability/metrics' },
          ],
        },
        {
          text: 'CI/CD',
          collapsed: true,
          items: [
            { text: 'Build', link: '/ci/build' },
            { text: 'GitHub Actions', link: '/ci/github-actions' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/st0o0/anvil' },
    ],

    editLink: {
      pattern: 'https://github.com/st0o0/anvil/edit/main/docs/:path',
    },

    search: {
      provider: 'local',
    },

    footer: {
      message: 'Code examples MIT · Documentation CC BY 4.0',
    },
  },

  vite: {
    plugins: [
      llmstxt(),
    ],
  },
})
