import { WorkForm } from '@/components/WorkForm';
import Link from 'next/link';
import { getGenres } from '@/lib/data';

export default async function NewWorkPage() {
    const genres = await getGenres();

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4">
                <Link href="/" className="p-2 hover:bg-slate-900 rounded-full transition-colors text-slate-500 hover:text-white">
                    ←
                </Link>
                <h1 className="text-3xl font-black">Register New Work</h1>
            </div>
            <WorkForm genres={genres} />
        </div>
    );
}
