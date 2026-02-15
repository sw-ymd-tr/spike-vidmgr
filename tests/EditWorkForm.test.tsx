/** @vitest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { EditWorkForm } from '../components/EditWorkForm';
import * as actions from '../lib/actions';

// Mock useRouter
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        refresh: vi.fn(),
    }),
}));

// Mock server actions
vi.mock('../lib/actions', () => ({
    updateWork: vi.fn(),
    searchWikipediaAction: vi.fn(),
    getWikipediaDetailsAction: vi.fn(),
    getWikipediaDetailsByUrlAction: vi.fn(),
}));

const mockMasters = {
    mediums: [{ id: 'm1', name: 'Anime' }],
    styles: [{ id: 's1', name: '2D' }],
    positions: [{ id: 'p1', name: 'Director' }],
    subRoles: [{ id: 'sr1', name: 'Lead' }],
    providers: [{ id: 'pr1', name: 'TV Tokyo' }],
    genres: [{ id: 'g1', name: 'Action' }],
    persons: [{ id: 'per1', name: 'Takeshi Honda' }],
};

const mockWork = {
    id: 'w1',
    title: 'Neon Genesis Evangelion',
    description: 'Original description',
    releaseYear: 1995,
    mediumId: 'm1',
    styleId: 's1',
    providerId: 'pr1',
    rating: 9.5,
    startDate: '1995-10-04T00:00:00.000Z',
    endDate: '1996-03-27T00:00:00.000Z',
    broadcastDay: 'Wednesday',
    broadcastTime: '18:30',
    wikipediaUrl: 'https://ja.wikipedia.org/wiki/NGE',
    genres: [],
    credits: [
        { personId: 'per1', positionId: 'p1', subRoleId: 'sr1', characterName: '' }
    ]
};

describe('EditWorkForm Component', () => {
    it('renders with existing work data', () => {
        render(<EditWorkForm work={mockWork} {...mockMasters} />);
        expect(screen.getByRole('textbox', { name: /Work Title/i })).toHaveValue('Neon Genesis Evangelion');
        expect(screen.getByRole('spinbutton', { name: /Release Year/i })).toHaveValue(1995);
        expect(screen.getByRole('combobox', { name: /Medium/i })).toHaveValue('m1');
    });

    it('handles Wikipedia enrichment flow', async () => {
        const mockSearchResults = [
            { pageid: 456, title: 'Evangelion', snippet: 'Eva snippet' }
        ];
        const mockDetails = {
            pageid: 456,
            title: 'Evangelion',
            extract: 'New extracted description',
            infobox: {
                releaseYear: 1995,
                medium: 'Anime'
            },
            wikipediaUrl: 'https://ja.wikipedia.org/wiki/Evangelion'
        };

        (actions.searchWikipediaAction as any).mockResolvedValue(mockSearchResults);
        (actions.getWikipediaDetailsAction as any).mockResolvedValue(mockDetails);

        render(<EditWorkForm work={mockWork} {...mockMasters} />);

        const searchInput = screen.getByPlaceholderText(/Search Wiki\.\.\./i);
        fireEvent.change(searchInput, { target: { value: 'Eva' } });
        fireEvent.keyDown(searchInput, { key: 'Enter', code: 'Enter' });

        await waitFor(() => {
            expect(screen.getByText('Evangelion')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Evangelion'));

        // Wait for compare panel
        await waitFor(() => {
            expect(screen.getByText(/Compare & Import/i)).toBeInTheDocument();
        });

        // Click apply for description
        const applyButtons = screen.getAllByRole('button', { name: /Apply/i });
        fireEvent.click(applyButtons[0]); // Assuming description is one of the first ones

        await waitFor(() => {
            expect(screen.getByRole('textbox', { name: /Description/i })).toHaveValue('New extracted description');
        });
    });
});
