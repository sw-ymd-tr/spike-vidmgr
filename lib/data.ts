import { prisma } from './prisma';

export async function getWorks() {
    return await prisma.videoWork.findMany({
        include: {
            genres: true,
            cast: {
                include: {
                    person: true
                }
            }
        }
    });
}

export async function getWorkById(id: string) {
    return await prisma.videoWork.findUnique({
        where: { id },
        include: {
            genres: true,
            directors: true,
            cast: {
                include: {
                    person: true
                }
            }
        }
    });
}

export async function getPersons() {
    return await prisma.person.findMany();
}

export async function getPersonById(id: string) {
    return await prisma.person.findUnique({
        where: { id }
    });
}

export async function getWorksByPerson(personId: string) {
    return await prisma.videoWork.findMany({
        where: {
            OR: [
                { directors: { some: { id: personId } } },
                { cast: { some: { personId: personId } } }
            ]
        },
        include: {
            directors: true,
            cast: true
        }
    });
}

export async function getGenres() {
    return await prisma.genre.findMany();
}

export async function getGenreById(id: string) {
    return await prisma.genre.findUnique({
        where: { id }
    });
}

// Server Actions for CRUD
export async function createWork(data: any) {
    return await prisma.videoWork.create({
        data: {
            ...data,
            genres: { connect: data.genreIds?.map((id: string) => ({ id })) },
            directors: { connect: data.directorIds?.map((id: string) => ({ id })) },
            cast: {
                create: data.cast?.map((c: any) => ({
                    personId: c.personId,
                    characterName: c.characterName,
                    role: c.role
                }))
            }
        }
    });
}
