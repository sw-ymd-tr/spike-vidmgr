const { PrismaClient } = require('@prisma/client');
const { PrismaLibSql } = require('@prisma/adapter-libsql');
const { createClient } = require('@libsql/client');
const path = require('path');
require('dotenv').config();

const dbPath = path.resolve(__dirname, 'dev.db');
const dbUrl = `file:${dbPath}`;
console.log('Using DB URL:', dbUrl);

const adapter = new PrismaLibSql({
    url: dbUrl
});
const prisma = new PrismaClient({ adapter });

async function main() {
    // Clean up
    try {
        await prisma.videoWorkCast.deleteMany({});
        await prisma.videoWork.deleteMany({});
        await prisma.person.deleteMany({});
        await prisma.genre.deleteMany({});

        // Genres
        const g1 = await prisma.genre.create({ data: { name: 'Sci-Fi' } });
        const g2 = await prisma.genre.create({ data: { name: 'Drama' } });
        const g3 = await prisma.genre.create({ data: { name: 'Action' } });
        const g4 = await prisma.genre.create({ data: { name: 'Fantasy' } });
        const g5 = await prisma.genre.create({ data: { name: 'Thriller' } });

        // Persons
        const p1 = await prisma.person.create({
            data: { name: 'Christopher Nolan', defaultRole: 'Director', bio: 'Renowned for mind-bending cinema.' }
        });
        const p2 = await prisma.person.create({
            data: { name: 'Cillian Murphy', defaultRole: 'Actor', bio: 'Versatile actor known for intense performances.' }
        });
        const p3 = await prisma.person.create({
            data: { name: 'Mamoru Hosoda', defaultRole: 'Director', bio: 'Famous anime director known for emotional storytelling.' }
        });
        const p4 = await prisma.person.create({
            data: { name: 'Yuki Kaji', defaultRole: 'Voice Actor', bio: 'Talented voice actor for many iconic anime roles.' }
        });

        // Video Works
        await prisma.videoWork.create({
            data: {
                title: 'Interstellar',
                description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
                releaseYear: 2014,
                type: 'Movie',
                rating: 8.7,
                provider: 'Warner Bros. Pictures',
                startDate: '2014-11-07',
                genres: { connect: [{ id: g1.id }, { id: g2.id }] },
                directors: { connect: [{ id: p1.id }] },
                cast: {
                    create: [
                        { personId: p2.id, characterName: 'Cooper', role: 'Lead' }
                    ]
                }
            }
        });

        await prisma.videoWork.create({
            data: {
                title: 'Summer Wars',
                description: 'A young math genius is asked by a crush to play the role of her fake fiance at her grandmother\'s 90th birthday party.',
                releaseYear: 2009,
                type: 'Anime',
                rating: 7.5,
                provider: 'Warner Bros. Japan',
                startDate: '2009-08-01',
                genres: { connect: [{ id: g1.id }, { id: g2.id }, { id: g4.id }] },
                directors: { connect: [{ id: p3.id }] },
                cast: {
                    create: [
                        { personId: p4.id, characterName: 'Kenji Koiso (Voice)', role: 'Lead' }
                    ]
                }
            }
        });

        await prisma.videoWork.create({
            data: {
                title: 'Tokyo Midnight',
                description: 'A suspenseful drama series following investigators in the neon-lit streets of Tokyo.',
                releaseYear: 2023,
                type: 'Drama',
                rating: 8.2,
                provider: 'Fuji TV',
                startDate: '2023-10-15',
                endDate: '2023-12-25',
                broadcastDay: 'Sunday',
                broadcastTime: '21:00',
                genres: { connect: [{ id: g2.id }, { id: g5.id }] },
                cast: {
                    create: [
                        { personId: p2.id, characterName: 'Detective Sato', role: 'Lead' }
                    ]
                }
            }
        });

        console.log('Seed completed.');
    } catch (e) {
        console.error(e);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

main();
