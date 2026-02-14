import { VideoWork, Person, Genre } from './types';

export const genres: Genre[] = [
    { id: 'g1', name: 'Sci-Fi' },
    { id: 'g2', name: 'Drama' },
    { id: 'g3', name: 'Action' },
    { id: 'g4', name: 'Fantasy' },
    { id: 'g5', name: 'Thriller' },
];

export const persons: Person[] = [
    { id: 'p1', name: 'Christopher Nolan', role: 'Director', bio: 'Renowned for mind-bending cinema.' },
    { id: 'p2', name: 'Cillian Murphy', role: 'Actor', bio: 'Versatile actor known for intense performances.' },
    { id: 'p3', name: 'Mamoru Hosoda', role: 'Director', bio: 'Famous anime director known for emotional storytelling.' },
    { id: 'p4', name: 'Yuki Kaji', role: 'Voice Actor', bio: 'Talented voice actor for many iconic anime roles.' },
    { id: 'p5', name: 'Greta Gerwig', role: 'Director', bio: 'Acclaimed director of modern classics.' },
];

export const videoWorks: VideoWork[] = [
    {
        id: 'w1',
        title: 'Interstellar',
        description: 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity\'s survival.',
        releaseYear: 2014,
        type: 'Movie',
        genreIds: ['g1', 'g2'],
        cast: [{ personId: 'p2', characterName: 'Cooper' }],
        directorIds: ['p1'],
        rating: 8.7,
        provider: 'Warner Bros. Pictures',
        startDate: '2014-11-07'
    },
    {
        id: 'w2',
        title: 'Summer Wars',
        description: 'A young math genius is asked by a crush to play the role of her fake fiance at her grandmother\'s 90th birthday party.',
        releaseYear: 2009,
        type: 'Anime',
        genreIds: ['g1', 'g2', 'g4'],
        cast: [{ personId: 'p4', characterName: 'Kenji Koiso (Voice)' }],
        directorIds: ['p3'],
        rating: 7.5,
        provider: 'Warner Bros. Japan',
        startDate: '2009-08-01'
    },
    {
        id: 'w3',
        title: 'Tokyo Midnight',
        description: 'A suspenseful drama series following investigators in the neon-lit streets of Tokyo.',
        releaseYear: 2023,
        type: 'Drama',
        genreIds: ['g2', 'g5'],
        cast: [{ personId: 'p2', characterName: 'Detective Sato' }],
        directorIds: ['p5'],
        rating: 8.2,
        provider: 'Fuji TV',
        startDate: '2023-10-15',
        endDate: '2023-12-25',
        broadcastSchedule: {
            dayOfWeek: 'Sunday',
            time: '21:00'
        }
    }
];

export async function getWorks() {
    await new Promise(resolve => setTimeout(resolve, 500));
    return videoWorks;
}

export async function getWorkById(id: string) {
    await new Promise(resolve => setTimeout(resolve, 300));
    return videoWorks.find(w => w.id === id);
}

export async function getPersonById(id: string) {
    return persons.find(p => p.id === id);
}

export async function getWorksByPerson(personId: string) {
    return videoWorks.filter(w =>
        w.directorIds.includes(personId) ||
        w.cast.some(c => c.personId === personId)
    );
}

export async function getGenreById(id: string) {
    return genres.find(g => g.id === id);
}
