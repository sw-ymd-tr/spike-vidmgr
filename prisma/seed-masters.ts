import { PrismaClient } from '@prisma/client';
import { PrismaLibSql } from '@prisma/adapter-libsql';
import { createClient } from '@libsql/client';

const adapter = new PrismaLibSql({
    url: process.env.DATABASE_URL || 'file:./prisma/dev.db'
});

const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Seeding master data...');

    // Positions
    const positions = ['Director', 'Actor', 'Original Creator', 'Screenwriter', 'Producer', 'Editor', 'Cinematographer', 'Music'];
    for (const name of positions) {
        await prisma.position.upsert({
            where: { name },
            update: {},
            create: { name },
        });
    }

    // SubRoles (for Actors)
    const subRoles = ['Lead', 'Supporting', 'Guest', 'Cameo', 'Voice'];
    for (const name of subRoles) {
        await prisma.subRole.upsert({
            where: { name },
            update: {},
            create: { name },
        });
    }

    // Mediums
    const mediums = ['Movie', 'TV Series', 'Web Series', 'TV Movie', 'OVA', 'Theater'];
    for (const name of mediums) {
        await prisma.medium.upsert({
            where: { name },
            update: {},
            create: { name },
        });
    }

    // Styles
    const styles = ['Live Action', 'Anime', 'CG', 'Puppetry', 'Mixed'];
    for (const name of styles) {
        await prisma.style.upsert({
            where: { name },
            update: {},
            create: { name },
        });
    }

    console.log('Master data seeded successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
