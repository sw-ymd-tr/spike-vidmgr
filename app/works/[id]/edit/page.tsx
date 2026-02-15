import { EditWorkForm } from '@/components/EditWorkForm';
import { getWorkById, getMasters, getPersons } from '@/lib/data';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function EditWorkPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const work = await getWorkById(id);
    const { mediums, styles, positions, subRoles, providers, genres } = await getMasters();
    const persons = await getPersons();

    if (!work) {
        notFound();
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4">
                <Link href={`/works/${id}`} className="p-2 hover:bg-slate-900 rounded-full transition-colors text-slate-500 hover:text-white">
                    ←
                </Link>
                <div className="flex-1">
                    <h1 className="text-3xl font-black">Edit Work</h1>
                    <p className="text-slate-500 text-sm">Update details and manage personnel</p>
                </div>
            </div>

            <EditWorkForm
                work={work}
                mediums={mediums}
                styles={styles}
                positions={positions}
                subRoles={subRoles}
                providers={providers}
                genres={genres}
                persons={persons}
            />
        </div>
    );
}
