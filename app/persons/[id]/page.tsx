import { getPersonById, getWorksByPerson } from '@/lib/data';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PersonWikiWorkExtractor } from '@/components/PersonWikiWorkExtractor';

export default async function PersonPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const person = await getPersonById(id);

    if (!person) {
        notFound();
    }

    const relatedWorks = await getWorksByPerson(id);

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500">
            <section className="flex justify-between items-start">
                <div className="space-y-4">
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">{person.defaultRole}</span>
                    <h1 className="text-5xl font-black">{person.name}</h1>
                    <p className="text-xl text-slate-400 max-w-2xl leading-relaxed">
                        {person.bio}
                    </p>
                </div>
                <Link
                    href={`/persons/${id}/edit`}
                    className="text-xs font-bold text-indigo-400 hover:text-indigo-300 p-2 hover:bg-indigo-500/10 rounded-lg transition-all"
                >
                    EDIT
                </Link>
            </section>

            <section>
                <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-slate-200">
                    Filmography
                    <span className="text-sm font-normal text-slate-500 ml-2">({relatedWorks.length} works)</span>
                </h2>

                <div className="mb-8">
                    <PersonWikiWorkExtractor
                        personId={id}
                        personName={person.name}
                        existingWorkUrls={relatedWorks.map((w: any) => w.wikipediaUrl).filter(Boolean)}
                    />
                </div>

                <div className="grid gap-4">
                    {relatedWorks.map((work: any) => (
                        <Link
                            key={work.id}
                            href={`/works/${work.id}`}
                            className="group flex items-center justify-between p-5 rounded-2xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800 hover:border-slate-700 transition-all shadow-lg"
                        >
                            <div className="space-y-1">
                                <h3 className="font-bold text-lg text-slate-200 group-hover:text-cyan-400 transition-colors">{work.title}</h3>
                                <div className="flex gap-2 items-center">
                                    <span className="text-xs px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 uppercase font-black">{work.medium?.name || 'Unknown'}</span>
                                    <p className="text-sm text-slate-500">{work.releaseYear}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                                <div className="flex flex-col items-end">
                                    {work.credits.filter((c: any) => c.personId === person.id).map((c: any, i: number) => (
                                        <div key={i} className="flex gap-2 items-center">
                                            <span>{c.position?.name}</span>
                                            {c.subRole && <span className="text-slate-600 font-medium">({c.subRole.name})</span>}
                                            {c.characterName && <span className="text-indigo-400 italic">as {c.characterName}</span>}
                                        </div>
                                    ))}
                                </div>
                                <span className="text-slate-600">→</span>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    );
}
