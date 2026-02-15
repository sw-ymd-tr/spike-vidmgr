/** @vitest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { EditPersonForm } from '../components/EditPersonForm';

// Mock useRouter
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: vi.fn(),
        refresh: vi.fn(),
    }),
}));

const mockMasters = {
    positions: [{ id: 'pos1', name: 'Actor' }, { id: 'pos2', name: 'Director' }],
    subRoles: [{ id: 'sub1', name: 'Lead' }],
    allWorks: [{ id: 'work1', title: 'Test Move' }, { id: 'work2', title: 'Another Work' }],
};

const mockPerson = {
    id: 'p1',
    name: 'Hideaki Anno',
    defaultRole: 'Director',
    bio: 'Renowned director of Evangelion.',
    credits: [
        { workId: 'work1', positionId: 'pos2', subRoleId: '', characterName: '' }
    ]
};

describe('EditPersonForm Component', () => {
    it('renders with existing person data', () => {
        render(<EditPersonForm person={mockPerson} {...mockMasters} />);
        expect(screen.getByRole('textbox', { name: /Name/i })).toHaveValue('Hideaki Anno');
        expect(screen.getByRole('combobox', { name: /Default Role/i })).toHaveValue('Director');
        expect(screen.getByRole('textbox', { name: /Bio/i })).toHaveValue('Renowned director of Evangelion.');
    });

    it('handles adding and removing work credits', () => {
        render(<EditPersonForm person={mockPerson} {...mockMasters} />);

        // Initial credit
        expect(screen.getByDisplayValue('Test Move')).toBeInTheDocument();

        // Add work
        const addButton = screen.getByRole('button', { name: /\+ Add Work/i });
        fireEvent.click(addButton);

        // Should have a new select with first work as default
        const selects = screen.getAllByRole('combobox');
        // defaultRole is the 1st combobox, then work/position/subrole for each credit
        // Initial: 1 (defaultRole) + 3 (work1, pos2, sub) = 4 selects
        // After add: 4 + 3 = 7 selects
        expect(selects.length).toBe(7);

        // Remove work
        const removeButtons = screen.getAllByRole('button', { name: /✕/i });
        fireEvent.click(removeButtons[1]); // Remove the newly added one

        expect(screen.getAllByRole('combobox').length).toBe(4);
    });

    it('handles updating character name', () => {
        render(<EditPersonForm person={mockPerson} {...mockMasters} />);

        const charInput = screen.getByPlaceholderText(/Character Name\.\.\./i);
        fireEvent.change(charInput, { target: { value: 'Shinji Ikari' } });

        expect(charInput).toHaveValue('Shinji Ikari');
    });
});
