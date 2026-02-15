# Media Management Spike - Wikipedia Enrichment

This project is a technical spike for a Media/Person management system with automated data enrichment from Japanese Wikipedia.

## Tech Stack
- **Framework**: [Next.js](https://nextjs.org) (App Router)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Database**: [LibSQL](https://turso.tech/libsql) (SQLite compatible)
- **Styling**: Vanilla CSS with modern aesthetics.

## Key Features
- **Wikipedia Import**: Fetch work and person data directly from Wikipedia infoboxes.
- **Provider Auto-Registration**: Automatic registration of broadcasters/distributors via Wikipedia URLs.
- **Normalized Schema**: Structured relationships between works, persons, genres, mediums, and roles.

## Getting Started

### 1. Installation
```bash
npm install
```

### 2. Database Setup
Ensure you have the development database initialized:
```bash
npx prisma generate
npx prisma db push
```

### 3. Seed Master Data
The project requires initial master data (Media, Style, Positions):
```bash
node prisma/seed.js
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## AI Agent Context
For AI agents working on this codebase, please refer to [AGENTS.md](AGENTS.md) for detailed implementation patterns and architectural decisions.
