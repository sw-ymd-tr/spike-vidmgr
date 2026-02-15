# Project Context - Media/Person Management Spike

This document serves as a persistent "Source of Truth" for AI agents working on this project. It ensures continuity across sessions and provides context on architecture, tech stack, and implementation patterns.

## Project Overview
A technical spike exploring normalized entity management and automated data enrichment from Wikipedia for visual media works (Anime, TV, Films) and their associated personnel.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Database**: LibSQL (using `@libsql/client`)
- **ORM**: Prisma (using `@prisma/adapter-libsql`)
- **Styling**: Vanilla CSS (Modern aesthetics: dark mode, glassmorphism, micro-animations)
- **Testing**: Vitest, JSDom, React Testing Library (Newly integrated)

## Data Model (Summary)
The schema is normalized to prevent duplication and ensure entity integrity:
- **VideoWork**: Main entity for visual works. Linked to Medium, Style, and Provider.
- **Person**: Entity for directors, actors, and staff.
- **Provider**: Broadcaster/Distributor. Tracks `wikipediaUrl` for de-duplication.
- **Medium/Style**: Hierarchical categorization (e.g., TV Series vs. Shonen).
- **WorkCredit**: Many-to-Many relationship between `VideoWork` and `Person`, qualified by `Position` and `SubRole` (for actors).

## Core Implementation Patterns

### 1. Wikipedia Enrichment (`lib/wikipedia.ts`)
- extracts data from Japanese Wikipedia infoboxes and wikitext.
- Captures: Title, description, release dates, broadcast schedule, directors, and cast.
- Extracts Wikipedia URLs for Providers to enable auto-registration and matching.

### 2. Provider Auto-Registration (`lib/actions.ts`)
- New Providers found during Wikipedia import are automatically created using `upsert` on the provider name.
- `wikipediaUrl` is persisted to ensure consistent entity identification in subsequent imports.

### 3. Entity Normalization in Forms
- Both `WorkForm` and `EditWorkForm` support fuzzy matching for extracted entities.
- Users can selectively import Wikipedia data into specific fields.
- Wikipedia URLs for works and persons are editable to allow manual correction.

## UI/UX Guidelines
- **Rich Aesthetics**: Use vibrant colors, deep blacks (`bg-slate-950`), and consistent border/shadow treatments.
- **Dynamic Feedback**: Use "NEW" badges for auto-registered entities and transition animations for comparison panels.
- **Interactivity**: Micro-animations and hover effects should feel premium and responsive.

## Project Status & Roadmap
- [x] Schema normalization and data migration.
- [x] Wikipedia Provider auto-registration.
- [x] Editable Wikipedia URLs.
- [/] **Vitest Integration**: Infrastructure set up; needs unit and integration tests for server actions and parsing logic.
- [ ] **Data Validation**: Enhance server-side validation for form submissions.
