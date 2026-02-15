import { getPersons } from '@/lib/data';
import Link from 'next/link';

export default async function PersonnelPage() {
    const allPersons = await getPersons();

    return (
        <div className="space-y-8 pb-12">
            <section className="flex justify-between items-end border-b border-slate-800 pb-10">
                <div>
                    <h1 className="text-3xl font-black mb-2 tracking-tight">Personnel</h1>
                    <p className="text-slate-400">Browse directors, actors, and producers in the registry.</p>
                </div>
                <Link
                    href="/persons/new"
                    className="text-xs font-bold bg-slate-900 border border-slate-800 px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
                >
                    + Add Person
                </Link>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {allPersons.map((p: any) => (
                    <Link
                        key={p.id}
                        href={`/persons/${p.id}`}
                        className="p-5 rounded-2xl border border-slate-800 bg-slate-900/40 hover:bg-indigo-500/10 hover:border-indigo-500/30 transition-all group shadow-lg"
                    >
                        <div className="text-[10px] font-black text-indigo-400 mb-1 uppercase tracking-widest">{p.defaultRole}</div>
                        <div className="text-lg font-bold group-hover:text-cyan-400 transition-colors text-slate-200">{p.name}</div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
