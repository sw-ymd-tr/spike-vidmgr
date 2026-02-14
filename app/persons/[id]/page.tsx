import { getPersonById, getWorksByPerson } from '@/lib/data';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const person = await getPersonById(id);

    if (!person) {
        notFound();
    }

    const relatedWorks = await getWorksByPerson(id);

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
            <section className="space-y-4">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">{person.role}</span>
                <h1 className="text-5xl font-black">{person.name}</h1>
                <p className="text-xl text-slate-400 max-w-2xl leading-relaxed">
                    {person.bio}
                </p>
            </section>

            <section>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                    Filmography
                    <span className="text-sm font-normal text-slate-500 ml-2">({relatedWorks.length} works)</span>
                </h2>

                <div className="grid gap-4">
                    {relatedWorks.map(work => (
                        <Link
                            key={work.id}
                            href={`/works/${work.id}`}
                            className="group flex items-center justify-between p-4 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800 hover:border-slate-700 transition-all"
                        >
                            <div>
                                <h3 className="font-bold group-hover:text-cyan-400 transition-colors">{work.title}</h3>
                                <p className="text-sm text-slate-500">{work.type} • {work.releaseYear}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="text-sm px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                                    {work.directorIds.includes(person.id) ? 'Director' : 'Cast'}
                                </span>
                                <span className="text-slate-600">→</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}
