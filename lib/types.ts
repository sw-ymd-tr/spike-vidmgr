export interface Genre {
    id: string;
    name: string;
}

export interface Person {
    id: string;
    name: string;
    role: 'Actor' | 'Director' | 'Producer' | 'Voice Actor';
    bio: string;
}

export interface VideoWork {
    id: string;
    title: string;
    description: string;
    releaseYear: number;
    type: 'Movie' | 'Drama' | 'Anime';
    genreIds: string[];
    cast: { personId: string; characterName: string }[];
    directorIds: string[];
    rating: number;

    // New fields for expansion
    provider: string;      // TV Station, Distributor, or Streaming Platform
    startDate?: string;    // YYYY-MM-DD
    endDate?: string;      // YYYY-MM-DD (null for ongoing or movies)
    broadcastSchedule?: {
        dayOfWeek: string;
        time: string;
    };
}

export interface Review {
    id: string;
    workId: string;
    user: string;
    rating: number;
    comment: string;
    date: string;
}
