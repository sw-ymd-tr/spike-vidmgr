'use server';

import { prisma } from './prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createWork(formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const releaseYear = parseInt(formData.get('releaseYear') as string);
    const type = formData.get('type') as string;
    const rating = parseFloat(formData.get('rating') as string);
    const provider = formData.get('provider') as string;
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;
    const broadcastDay = formData.get('broadcastDay') as string;
    const broadcastTime = formData.get('broadcastTime') as string;

    const genreIds = formData.getAll('genres') as string[];

    // Basic validation
    if (!title || !type) return;

    await prisma.videoWork.create({
        data: {
            title,
            description,
            releaseYear,
            type,
            rating,
            provider,
            startDate: startDate || null,
            endDate: endDate || null,
            broadcastDay: broadcastDay || null,
            broadcastTime: broadcastTime || null,
            genres: {
                connect: genreIds.map((id) => ({ id })),
            },
        }
    });

    revalidatePath('/');
    redirect('/');
}

export async function updateWork(id: string, formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const releaseYear = parseInt(formData.get('releaseYear') as string);
    const type = formData.get('type') as string;
    const rating = parseFloat(formData.get('rating') as string);
    const provider = formData.get('provider') as string;
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;
    const broadcastDay = formData.get('broadcastDay') as string;
    const broadcastTime = formData.get('broadcastTime') as string;

    const genreIds = formData.getAll('genres') as string[];
    const directorIds = formData.getAll('directors') as string[];

    // Cast updates via JSON string for complex nested data
    const castJson = formData.get('castJson') as string;
    const castData = castJson ? JSON.parse(castJson) : [];

    if (!title || !type) return;

    await prisma.videoWork.update({
        where: { id },
        data: {
            title,
            description,
            releaseYear,
            type,
            rating,
            provider,
            startDate: startDate || null,
            endDate: endDate || null,
            broadcastDay: broadcastDay || null,
            broadcastTime: broadcastTime || null,
            genres: {
                set: [], // Clear existing
                connect: genreIds.map((id) => ({ id })),
            },
            directors: {
                set: [], // Clear existing
                connect: directorIds.map((id) => ({ id })),
            },
            cast: {
                deleteMany: {}, // Clear existing cast mapping
                create: castData.map((c: any) => ({
                    personId: c.personId,
                    role: c.role,
                    characterName: c.characterName
                }))
            }
        }
    });

    revalidatePath(`/works/${id}`);
    revalidatePath('/');
    redirect(`/works/${id}`);
}

export async function deleteWork(id: string) {
    await prisma.videoWork.delete({ where: { id } });
    revalidatePath('/');
    redirect('/');
}

export async function createPerson(formData: FormData) {
    const name = formData.get('name') as string;
    const bio = formData.get('bio') as string;
    const defaultRole = formData.get('defaultRole') as string;

    if (!name) return;

    await prisma.person.create({
        data: {
            name,
            bio,
            defaultRole
        }
    });

    revalidatePath('/persons');
    redirect('/persons');
}

export async function updatePerson(id: string, formData: FormData) {
    const name = formData.get('name') as string;
    const bio = formData.get('bio') as string;
    const defaultRole = formData.get('defaultRole') as string;

    const filmographyJson = formData.get('filmographyJson') as string;
    const filmographyData = filmographyJson ? JSON.parse(filmographyJson) : [];

    if (!name) return;

    // Separate directors and cast entries
    const directorWorkIds = filmographyData
        .filter((f: any) => f.role === 'Director')
        .map((f: any) => ({ id: f.workId }));

    const castEntries = filmographyData
        .filter((f: any) => f.role !== 'Director')
        .map((f: any) => ({
            workId: f.workId,
            role: f.role,
            characterName: f.characterName
        }));

    await prisma.$transaction(async (tx) => {
        // 1. Update basic person details and Reset Director relationships
        await tx.person.update({
            where: { id },
            data: {
                name,
                bio,
                defaultRole,
                directed: {
                    set: directorWorkIds // Re-sets all director relationships
                }
            }
        });

        // 2. Reset Cast relationships
        // Delete all cast entries for this person
        await tx.videoWorkCast.deleteMany({
            where: { personId: id }
        });

        // 3. Create new Cast entries
        if (castEntries.length > 0) {
            await tx.videoWorkCast.createMany({
                data: castEntries.map((c: any) => ({
                    personId: id,
                    workId: c.workId,
                    role: c.role,
                    characterName: c.characterName
                }))
            });
        }
    });

    revalidatePath(`/persons/${id}`);
    revalidatePath('/persons');
    redirect(`/persons/${id}`);
}
