import { EditPersonForm } from '@/components/EditPersonForm';
import { getPersonById, getWorksByPerson, getWorks } from '@/lib/data';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function EditPersonPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const person = await getPersonById(id);

    if (!person) {
        notFound();
    }

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center gap-4">
                <Link href={`/persons/${id}`} className="p-2 hover:bg-slate-900 rounded-full transition-colors text-slate-500 hover:text-white">
                    ←
                </Link>
                <div className="flex-1">
                    <h1 className="text-3xl font-black">Edit Person</h1>
                </div>
            </div>

            <EditPersonForm person={{ ...person, works: await getWorksByPerson(id) }} allWorks={await getWorks()} />
        </div>
    );
}
