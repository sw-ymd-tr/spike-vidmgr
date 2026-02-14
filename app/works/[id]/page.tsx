import { getWorkById, getGenreById, getPersonById } from '@/lib/data';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function WorkPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const work = await getWorkById(id);

    if (!work) {
        notFound();
    }

    const directors = await Promise.all(work.directorIds.map(id => getPersonById(id)));
    const genres = await Promise.all(work.genreIds.map(id => getGenreById(id)));
    const cast = await Promise.all(
        work.cast.map(async (c) => ({
            ...c,
            person: await getPersonById(c.personId)
        }))
    );

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header Section */}
            <section className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <span className={`px-3 py-1 rounded text-xs font-black uppercase tracking-widest border ${work.type === 'Movie' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            work.type === 'Drama' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}>
                        {work.type}
                    </span>
                    <span className="text-slate-500 font-medium">{work.releaseYear}</span>
                    <span className="h-4 w-[1px] bg-slate-800"></span>
                    <span className="text-slate-400 text-sm">{work.provider}</span>
                </div>

                <h1 className="text-4xl md:text-6xl font-black tracking-tight">{work.title}</h1>

                <div className="flex flex-wrap gap-2">
                    {genres.map(g => (
                        <span key={g?.id} className="text-xs font-medium bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-slate-400">
                            {g?.name}
                        </span>
                    ))}
                </div>
            </section>

            {/* Broadcasting / Distribution Info Card */}
            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
                <div className="space-y-1">
                    <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Distribution / Network</h3>
                    <p className="text-slate-200 font-semibold">{work.provider}</p>
                </div>

                <div className="space-y-1">
                    <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                        {work.type === 'Movie' ? 'Release Date' : 'Broadcast Period'}
                    </h3>
                    <p className="text-slate-200 font-semibold">
                        {work.startDate} {work.endDate ? `~ ${work.endDate}` : (work.type !== 'Movie' ? '(Ongoing)' : '')}
                    </p>
                </div>

                {work.broadcastSchedule && (
                    <div className="space-y-1 sm:col-span-2 pt-3 border-t border-slate-800 mt-2">
                        <h3 className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold">Broadcast Schedule</h3>
                        <p className="text-slate-200 font-semibold flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-xs">Every {work.broadcastSchedule.dayOfWeek}</span>
                            <span>{work.broadcastSchedule.time}</span>
                        </p>
                    </div>
                )}
            </section>

            {/* Description */}
            <section className="space-y-4">
                <h2 className="text-xl font-bold text-slate-200">Synopsis</h2>
                <p className="text-lg text-slate-400 leading-relaxed max-w-3xl">
                    {work.description}
                </p>
            </section>

            <div className="grid md:grid-cols-2 gap-12">
                {/* Staff */}
                <section className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
                        <span className="w-8 h-[1px] bg-indigo-500"></span>
                        Production
                    </h2>
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-xs uppercase tracking-tighter text-slate-500 mb-2">Director</h3>
                            <div className="flex flex-col gap-2">
                                {directors.map(d => (
                                    <Link key={d?.id} href={`/persons/${d?.id}`} className="text-lg font-medium hover:text-cyan-400 transition-colors inline-flex items-center gap-2">
                                        {d?.name}
                                        <span className="text-[10px] px-1.5 py-0.5 rounded border border-slate-800 text-slate-600">Bio →</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Cast */}
                <section className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
                        <span className="w-8 h-[1px] bg-rose-500"></span>
                        Cast
                    </h2>
                    <div className="grid gap-3">
                        {cast.map(item => (
                            <div key={item.personId} className="flex justify-between items-center p-3.5 rounded-xl bg-slate-900/40 border border-slate-800/50 hover:bg-slate-800/40 transition-colors group">
                                <Link href={`/persons/${item.personId}`} className="font-semibold group-hover:text-cyan-400 transition-colors">
                                    {item.person?.name}
                                </Link>
                                <span className="text-sm text-slate-500 italic font-medium">{item.characterName}</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
}
