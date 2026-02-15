'use server';
// Triggering re-compilation for schema changes
import { prisma } from './prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createWork(formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const releaseYearStr = formData.get('releaseYear') as string;
    const mediumId = formData.get('mediumId') as string;
    const styleId = formData.get('styleId') as string;
    const providerId = formData.get('providerId') as string;
    const ratingStr = formData.get('rating') as string;
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;
    const broadcastDay = formData.get('broadcastDay') as string;
    const broadcastTime = formData.get('broadcastTime') as string;
    const wikipediaUrl = formData.get('wikipediaUrl') as string;
    const newProviderName = formData.get('newProviderName') as string;
    const newProviderWikiUrl = formData.get('newProviderWikiUrl') as string;

    const genreIds = formData.getAll('genres') as string[];
    const creditsJson = formData.get('creditsJson') as string;
    const credits = creditsJson ? JSON.parse(creditsJson) : [];

    // Parse and validate numeric fields
    const releaseYear = releaseYearStr ? parseInt(releaseYearStr) : new Date().getFullYear();
    const rating = ratingStr ? parseFloat(ratingStr) : 0;

    // Basic validation
    if (!title) return;
    if (isNaN(releaseYear) || isNaN(rating)) return;

    // Handle Provider Auto-Registration
    let actualProviderId = providerId || null;
    if (newProviderName) {
        const provider = await prisma.provider.upsert({
            where: { name: newProviderName },
            update: { wikipediaUrl: newProviderWikiUrl || undefined },
            create: { name: newProviderName, wikipediaUrl: newProviderWikiUrl || null },
        });
        actualProviderId = provider.id;
    }

    // Create the work
    const work = await prisma.videoWork.create({
        data: {
            title,
            description,
            releaseYear,
            rating,
            startDate: startDate || null,
            endDate: endDate || null,
            broadcastDay: broadcastDay || null,
            broadcastTime: broadcastTime || null,
            wikipediaUrl: wikipediaUrl || null,
            mediumId: mediumId || null,
            styleId: styleId || null,
            providerId: actualProviderId,
            genres: {
                connect: genreIds.map((id) => ({ id })),
            },
            credits: {
                create: credits.map((c: any) => ({
                    personId: c.personId,
                    positionId: c.positionId,
                    subRoleId: c.subRoleId || null,
                    characterName: c.characterName || null,
                }))
            }
        }
    });

    revalidatePath('/');
    redirect('/');
}

export async function updateWork(id: string, formData: FormData) {
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const mediumId = formData.get('mediumId') as string;
    const styleId = formData.get('styleId') as string;
    const providerId = formData.get('providerId') as string;
    const rating = parseFloat(formData.get('rating') as string);
    const startDate = formData.get('startDate') as string;
    const endDate = formData.get('endDate') as string;
    const broadcastDay = formData.get('broadcastDay') as string;
    const broadcastTime = formData.get('broadcastTime') as string;
    const wikipediaUrl = formData.get('wikipediaUrl') as string;
    const newProviderName = formData.get('newProviderName') as string;
    const newProviderWikiUrl = formData.get('newProviderWikiUrl') as string;

    const genreIds = formData.getAll('genres') as string[];

    // Credits updates via JSON string
    const creditsJson = formData.get('creditsJson') as string;
    const creditData = creditsJson ? JSON.parse(creditsJson) : []; // [{ personId, positionId, subRoleId, characterName }]

    if (!title) return;

    const releaseYear = parseInt(formData.get('releaseYear') as string);

    // Process new directors/cast from Wiki extracts (if any)
    const newDirectorNames = formData.getAll('newDirectors') as string[];
    const newCastNames = formData.getAll('newCast') as string[];

    const directorPosition = await prisma.position.findUnique({ where: { name: 'Director' } });
    const actorPosition = await prisma.position.findUnique({ where: { name: 'Actor' } });

    // Handle Wiki extracts for PERSONNEL REGISTRATION
    if (newDirectorNames.length > 0 && directorPosition) {
        for (const name of newDirectorNames) {
            let person = await prisma.person.findFirst({ where: { name } });
            if (!person) {
                person = await prisma.person.create({ data: { name, bio: '', defaultRole: 'Director' } });
            }
            // Add to creditData if not already there
            if (!creditData.some((c: any) => c.personId === person?.id && c.positionId === directorPosition.id)) {
                creditData.push({ personId: person.id, positionId: directorPosition.id });
            }
        }
    }

    if (newCastNames.length > 0 && actorPosition) {
        for (const name of newCastNames) {
            let person = await prisma.person.findFirst({ where: { name } });
            if (!person) {
                person = await prisma.person.create({ data: { name, bio: '', defaultRole: 'Actor' } });
            }
            // Add to creditData if not already there
            if (!creditData.some((c: any) => c.personId === person?.id && c.positionId === actorPosition.id)) {
                creditData.push({ personId: person.id, positionId: actorPosition.id });
            }
        }
    }

    // Handle Provider Auto-Registration
    let actualProviderId = providerId || null;
    if (newProviderName) {
        const provider = await prisma.provider.upsert({
            where: { name: newProviderName },
            update: { wikipediaUrl: newProviderWikiUrl || undefined },
            create: { name: newProviderName, wikipediaUrl: newProviderWikiUrl || null },
        });
        actualProviderId = provider.id;
    }

    await prisma.videoWork.update({
        where: { id },
        data: {
            title,
            description,
            releaseYear,
            rating,
            startDate: startDate || null,
            endDate: endDate || null,
            broadcastDay: broadcastDay || null,
            broadcastTime: broadcastTime || null,
            mediumId: mediumId || null,
            styleId: styleId || null,
            providerId: actualProviderId,
            wikipediaUrl: wikipediaUrl || null,
            genres: {
                set: [],
                connect: genreIds.map((id) => ({ id })),
            },
            credits: {
                deleteMany: {},
                create: creditData.map((c: any) => ({
                    personId: c.personId,
                    positionId: c.positionId,
                    subRoleId: c.subRoleId || null,
                    characterName: c.characterName || null,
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

    const creditsJson = formData.get('creditsJson') as string;
    const creditData = creditsJson ? JSON.parse(creditsJson) : [];

    if (!name) return;

    await prisma.$transaction(async (tx) => {
        // 1. Update basic person details
        await tx.person.update({
            where: { id },
            data: {
                name,
                bio,
                defaultRole
            }
        });

        // 2. Reset WorkCredit relationships for this person
        await tx.workCredit.deleteMany({
            where: { personId: id }
        });

        // 3. Create new WorkCredit entries
        if (creditData.length > 0) {
            for (const c of creditData) {
                await tx.workCredit.create({
                    data: {
                        personId: id,
                        workId: c.workId,
                        positionId: c.positionId,
                        subRoleId: c.subRoleId || null,
                        characterName: c.characterName || null
                    }
                });
            }
        }
    });

    revalidatePath(`/persons/${id}`);
    revalidatePath('/persons');
    redirect(`/persons/${id}`);
}

import { searchWikipedia, getWikipediaDetails, getWikipediaPersonPage } from './wikipedia';

export async function searchWikipediaAction(query: string) {
    return await searchWikipedia(query);
}

export async function getWikipediaDetailsAction(pageId: number) {
    return await getWikipediaDetails(pageId);
}

export async function getWikipediaDetailsByUrlAction(url: string) {
    try {
        const urlObj = new URL(url);
        const title = decodeURIComponent(urlObj.pathname.split('/').pop() || '').replace(/_/g, ' ');
        if (!title) return null;
        return await getWikipediaDetails(title);
    } catch (error) {
        console.error('Failed to parse Wikipedia URL:', error);
        return null;
    }
}

export async function getWikipediaPersonWorksAction(pageId: number) {
    return await getWikipediaPersonPage(pageId);
}

export async function registerWorkFromWikiForPerson(personId: string, workData: any) {
    const { title, year, isLead, role, section, wikipediaUrl } = workData;

    // Check if person exists
    const person = await prisma.person.findUnique({ where: { id: personId } });
    if (!person) throw new Error('Person not found');

    // Attempt to find existing work by wikipediaUrl (preferred) or title
    let work = null;
    if (wikipediaUrl) {
        work = await prisma.videoWork.findFirst({ where: { wikipediaUrl } });
    }

    // Fallback to title if URL not found (or wasn't provided for identity)
    if (!work) {
        work = await prisma.videoWork.findFirst({ where: { title } });
    }

    if (!work) {
        // Search for full work details on Wikipedia if not already known
        const searchResults = await searchWikipedia(title);
        let details = null;
        if (searchResults.length > 0) {
            const bestMatch = searchResults.find(r => r.title === title) || searchResults[0];
            details = await getWikipediaDetails(bestMatch.pageid);
        }

        const releaseYear = year ? parseInt(year) : (details?.infobox?.releaseYear || new Date().getFullYear());
        const description = details?.extract || '';
        const providerName = details?.infobox?.provider || '';

        // Find or create Provider (Auto-registration)
        let providerId = null;
        if (providerName) {
            const provider = await prisma.provider.upsert({
                where: { name: providerName },
                update: {}, // We don't have URL here yet easily, but we upsert by name
                create: { name: providerName },
            });
            providerId = provider.id;
        }

        // Map Section to Medium/Style
        let mediumName = 'Movie';
        let styleName = 'Live Action';

        if (section === 'TV Drama') {
            mediumName = 'TV Series';
            styleName = 'Live Action';
        } else if (section === 'Anime') {
            mediumName = 'TV Series'; // Default to TV for anime in person pages usually
            styleName = 'Anime';
        }

        const [medium, style] = await Promise.all([
            prisma.medium.upsert({ where: { name: mediumName }, update: {}, create: { name: mediumName } }),
            prisma.style.upsert({ where: { name: styleName }, update: {}, create: { name: styleName } })
        ]);

        // Create the work
        work = await prisma.videoWork.create({
            data: {
                title,
                description,
                releaseYear,
                rating: 0,
                wikipediaUrl: wikipediaUrl || null,
                mediumId: medium.id,
                styleId: style.id,
                providerId: providerId,
                startDate: details?.infobox?.startDate || null,
                endDate: details?.infobox?.endDate || null,
                broadcastDay: details?.infobox?.broadcastDay || null,
                broadcastTime: details?.infobox?.broadcastTime || null,
            }
        });
    } else {
        // Smart Merging (Simplified for normalized structure)
        const updates: any = {};
        const existingWork = work as any;
        if (!existingWork.wikipediaUrl && wikipediaUrl) updates.wikipediaUrl = wikipediaUrl;

        // Fetch details if missing crucial info
        if (!existingWork.description || !existingWork.providerId) {
            const searchResults = await searchWikipedia(title);
            if (searchResults.length > 0) {
                const bestMatch = searchResults.find(r => r.title === title) || searchResults[0];
                const details = await getWikipediaDetails(bestMatch.pageid);
                if (details) {
                    if (!work.description && details.extract) updates.description = details.extract;
                    if (!existingWork.providerId && details.infobox?.provider) {
                        const provider = await prisma.provider.upsert({
                            where: { name: details.infobox.provider },
                            update: {},
                            create: { name: details.infobox.provider },
                        });
                        updates.providerId = provider.id;
                    }
                }
            }
        }

        if (Object.keys(updates).length > 0) {
            await prisma.videoWork.update({
                where: { id: work.id },
                data: updates
            });
        }
    }

    // Link the person via WorkCredit
    const position = await prisma.position.findUnique({
        where: { name: person.defaultRole === 'Director' ? 'Director' : 'Actor' }
    });

    if (position) {
        const isLinked = await prisma.workCredit.findFirst({
            where: { workId: work.id, personId, positionId: position.id }
        });

        if (!isLinked) {
            const subRole = !isLead ? null : await prisma.subRole.findUnique({ where: { name: 'Lead' } });

            await prisma.workCredit.create({
                data: {
                    workId: work.id,
                    personId,
                    positionId: position.id,
                    subRoleId: subRole?.id || null,
                    characterName: role || null
                }
            });
        }
    }

    revalidatePath(`/persons/${personId}`);
    revalidatePath('/');
    return { success: true, workId: work.id };
}
