import { prisma } from './prisma';

export async function getWorks() {
    return await prisma.videoWork.findMany({
        include: {
            genres: true,
            medium: true,
            style: true,
            provider: true,
            credits: {
                include: {
                    person: true,
                    position: true,
                    subRole: true
                }
            }
        },
        orderBy: { releaseYear: 'desc' }
    });
}

export async function getWorkById(id: string) {
    return await prisma.videoWork.findUnique({
        where: { id },
        include: {
            genres: true,
            medium: true,
            style: true,
            provider: true,
            credits: {
                include: {
                    person: true,
                    position: true,
                    subRole: true
                }
            }
        }
    });
}

export async function getPersons() {
    return await prisma.person.findMany({
        orderBy: { name: 'asc' }
    });
}

export async function getPersonById(id: string) {
    return await prisma.person.findUnique({
        where: { id },
        include: {
            credits: {
                include: {
                    work: true,
                    position: true,
                    subRole: true
                }
            }
        }
    });
}

export async function getWorksByPerson(personId: string) {
    return await prisma.videoWork.findMany({
        where: {
            credits: {
                some: { personId: personId }
            }
        },
        include: {
            medium: true,
            style: true,
            credits: {
                include: {
                    position: true,
                    subRole: true
                }
            }
        },
        orderBy: { releaseYear: 'desc' }
    });
}

export async function getGenres() {
    return await prisma.genre.findMany({ orderBy: { name: 'asc' } });
}

export async function getMasters() {
    const [mediums, styles, positions, subRoles, providers, genres] = await Promise.all([
        prisma.medium.findMany({ orderBy: { name: 'asc' } }),
        prisma.style.findMany({ orderBy: { name: 'asc' } }),
        prisma.position.findMany({ orderBy: { name: 'asc' } }),
        prisma.subRole.findMany({ orderBy: { name: 'asc' } }),
        prisma.provider.findMany({ orderBy: { name: 'asc' } }),
        prisma.genre.findMany({ orderBy: { name: 'asc' } }),
    ]);
    return { mediums, styles, positions, subRoles, providers, genres };
}
