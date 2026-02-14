import { persons, videoWorks } from '@/lib/data';
import Link from 'next/link';

export default function DatabasePage() {
    const allPersons = persons;

    return (
        <div className="space-y-8">
            <section>
                <h1 className="text-3xl font-bold mb-2">Personnel Database</h1>
                <p className="text-slate-400">Browse directors, actors, and producers in the registry.</p>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {allPersons.map((p) => (
                    <Link
                        key={p.id}
                        href={`/persons/${p.id}`}
                        className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-indigo-500/10 hover:border-indigo-500/30 transition-all group"
                    >
                        <div className="text-xs font-bold text-indigo-400 mb-1 uppercase">{p.role}</div>
                        <div className="text-lg font-bold group-hover:text-cyan-400 transition-colors">{p.name}</div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
