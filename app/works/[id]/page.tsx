import { getWorkById } from '@/lib/data';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteWork } from '@/lib/actions';

export default async function WorkPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const work = await getWorkById(id);

    if (!work) {
        notFound();
    }

    // Separate Lead and Other actors
    const leads = work.cast.filter((c: any) => c.role === 'Lead');
    const supporting = work.cast.filter((c: any) => c.role !== 'Lead');

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header Section */}
            <section className="flex justify-between items-start gap-6">
                <div className="space-y-6">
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
                        {work.genres.map((g: any) => (
                            <span key={g.id} className="text-xs font-medium bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-slate-400">
                                {g.name}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="flex gap-2">
                    <Link href={`/works/${id}/edit`} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 p-2 hover:bg-indigo-500/10 rounded-lg transition-all">
                        EDIT
                    </Link>
                    <form action={async () => {
                        'use server';
                        await deleteWork(id);
                    }}>
                        <button className="text-xs font-bold text-red-500 hover:text-red-400 p-2 hover:bg-red-500/10 rounded-lg transition-all">
                            DELETE
                        </button>
                    </form>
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

                {work.broadcastDay && (
                    <div className="space-y-1 sm:col-span-2 pt-3 border-t border-slate-800 mt-2">
                        <h3 className="text-[10px] uppercase tracking-widest text-emerald-500 font-bold">Broadcast Schedule</h3>
                        <p className="text-slate-200 font-semibold flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-xs">Every {work.broadcastDay}</span>
                            <span>{work.broadcastTime}</span>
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
                {/* Production */}
                <section className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
                        <span className="w-8 h-[1px] bg-indigo-500"></span>
                        Production
                    </h2>
                    <div>
                        <h3 className="text-xs uppercase tracking-tighter text-slate-500 mb-2">Director</h3>
                        <div className="flex flex-col gap-2">
                            {work.directors.map((d: any) => (
                                <Link key={d.id} href={`/persons/${d.id}`} className="text-lg font-medium hover:text-cyan-400 transition-colors">
                                    {d.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Cast */}
                <section className="space-y-8">
                    <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
                        <span className="w-8 h-[1px] bg-rose-500"></span>
                        Cast
                    </h2>

                    {leads.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-rose-500/70">Main Cast</h3>
                            <div className="grid gap-3">
                                {leads.map((item: any) => (
                                    <div key={item.id} className="flex justify-between items-center p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 group">
                                        <Link href={`/persons/${item.personId}`} className="font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">
                                            {item.person.name}
                                        </Link>
                                        <span className="text-sm text-rose-400 font-medium">{item.characterName}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {supporting.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">Supporting Cast</h3>
                            <div className="grid gap-2">
                                {supporting.map((item: any) => (
                                    <div key={item.id} className="flex justify-between items-center p-3 rounded-xl bg-slate-900/40 border border-slate-800/50">
                                        <Link href={`/persons/${item.personId}`} className="font-medium text-slate-300 hover:text-cyan-400 transition-colors">
                                            {item.person.name}
                                        </Link>
                                        <span className="text-xs text-slate-500 italic">{item.characterName}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}
