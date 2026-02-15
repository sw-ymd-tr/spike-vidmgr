/** @vitest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { WorkForm } from '../components/WorkForm';
import * as actions from '../lib/actions';

// Mock server actions
vi.mock('../lib/actions', () => ({
    searchWikipediaAction: vi.fn(),
    getWikipediaDetailsAction: vi.fn(),
    createWork: vi.fn(),
}));

const mockMasters = {
    mediums: [{ id: 'm1', name: 'Anime' }],
    styles: [{ id: 's1', name: '2D' }],
    positions: [{ id: 'p1', name: 'Director' }],
    subRoles: [{ id: 'sr1', name: 'Lead' }],
    providers: [{ id: 'pr1', name: 'TV Tokyo' }],
    genres: [{ id: 'g1', name: 'Action' }],
};

describe('WorkForm Component', () => {
    it('renders the form with basic fields', () => {
        render(<WorkForm masters={mockMasters} />);
        expect(screen.getByLabelText(/Work Title/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /REGISTER WORK/i })).toBeInTheDocument();
    });

    it('handles Wikipedia search and selection', async () => {
        const mockSearchResults = [
            { pageid: 123, title: 'Test Work', snippet: 'A test work snippet' }
        ];
        const mockDetails = {
            pageid: 123,
            title: 'Test Work',
            extract: 'Extracted description',
            infobox: {
                releaseYear: 2024,
                medium: 'Anime'
            },
            wikipediaUrl: 'https://ja.wikipedia.org/wiki/Test_Work'
        };

        (actions.searchWikipediaAction as any).mockResolvedValue(mockSearchResults);
        (actions.getWikipediaDetailsAction as any).mockResolvedValue(mockDetails);

        render(<WorkForm masters={mockMasters} />);

        const titleInput = screen.getByRole('textbox', { name: /Work Title/i });
        fireEvent.change(titleInput, { target: { value: 'Test' } });

        const searchButton = screen.getByRole('button', { name: /Search Wikipedia/i });
        fireEvent.click(searchButton);

        await waitFor(() => {
            expect(screen.getByText('Test Work')).toBeInTheDocument();
        });

        fireEvent.click(screen.getByText('Test Work'));

        await waitFor(() => {
            expect(screen.getByLabelText(/Description/i)).toHaveValue('Extracted description');
            expect(screen.getByLabelText(/Release Year/i)).toHaveValue(2024);
        });
    });
});
