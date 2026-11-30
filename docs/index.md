---
layout: home

hero:
  name: Anvil
  text: ".NET conventions for humans and agents"
  tagline: An opinionated convention pack for .NET and Akka.NET. Ships as documentation, llms.txt, project templates, and AI tooling — so you and your agent follow the same rules.
  image:
    src: /anvil.svg
    alt: Anvil
  actions:
    - theme: brand
      text: Get Started
      link: /getting-started/project-scaffolding
    - theme: alt
      text: AI Integration
      link: /ai/overview
    - theme: alt
      text: GitHub
      link: https://github.com/st0o0/anvil

features:
  - icon: 🤖
    title: AI-First
    details: "Every convention is available as llms.txt for agents, CLAUDE.md for per-project context, and Slopwatch as a real-time guard rail."
    link: /ai/overview
  - icon: 🔧
    title: C# Fundamentals
    details: Naming, type design, enums, async patterns — the foundation everything else builds on.
    link: /csharp/coding-standards
  - icon: 🚀
    title: Akka.NET
    details: Actor design, state management, messaging, persistence, streams, clustering, supervision.
    link: /akka/actor-design
  - icon: 🧩
    title: API Design
    details: Minimal API endpoints, models, mapping — clean request/response boundaries.
    link: /api/minimal-api
  - icon: ✅
    title: Testing
    details: Philosophy-first testing — assertions, actor testing, mutation testing, architecture tests.
    link: /testing/philosophy
  - icon: 🛡️
    title: Slopwatch
    details: LLM anti-cheat. Catches disabled tests, warning suppression, and other shortcuts AI agents take. Runs as a hook and CI gate.
    link: /ai/slopwatch
  - icon: 🔍
    title: AKR
    details: Akka.NET source intelligence via MCP. Agents look up real source code instead of guessing APIs.
    link: /ai/akr
  - icon: 📄
    title: llms.txt
    details: Machine-readable convention index at the site root. One URL gives your agent all the rules.
    link: /ai/llms-txt
---
