import { describe, it, expect, vi } from 'vitest';
import { getMasters } from '../lib/data';
import { prisma } from '../lib/prisma';

// Mock prisma
vi.mock('../lib/prisma', () => ({
    prisma: {
        medium: { findMany: vi.fn() },
        style: { findMany: vi.fn() },
        position: { findMany: vi.fn() },
        subRole: { findMany: vi.fn() },
        provider: { findMany: vi.fn() },
        genre: { findMany: vi.fn() },
    }
}));

describe('Data Fetching Utilities', () => {
    describe('getMasters', () => {
        it('should fetch all master entities', async () => {
            const mockData = [{ id: '1', name: 'Test' }];

            (prisma.medium.findMany as any).mockResolvedValue(mockData);
            (prisma.style.findMany as any).mockResolvedValue(mockData);
            (prisma.position.findMany as any).mockResolvedValue(mockData);
            (prisma.subRole.findMany as any).mockResolvedValue(mockData);
            (prisma.provider.findMany as any).mockResolvedValue(mockData);
            (prisma.genre.findMany as any).mockResolvedValue(mockData);

            const result = await getMasters();

            expect(prisma.medium.findMany).toHaveBeenCalled();
            expect(prisma.style.findMany).toHaveBeenCalled();
            expect(prisma.position.findMany).toHaveBeenCalled();
            expect(prisma.subRole.findMany).toHaveBeenCalled();
            expect(prisma.provider.findMany).toHaveBeenCalled();
            expect(prisma.genre.findMany).toHaveBeenCalled();

            expect(result).toEqual({
                mediums: mockData,
                styles: mockData,
                positions: mockData,
                subRoles: mockData,
                providers: mockData,
                genres: mockData,
            });
        });
    });
});
