import Link from 'next/link';
import { getWorks } from '@/lib/data';
import { ToggleView } from '@/components/ToggleView';
import { Suspense } from 'react';

export default async function Home({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const works = await getWorks();
  const { view = 'grid' } = await searchParams;

  return (
    <div className="space-y-8 pb-12">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-10">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">Media Registry</h1>
          <p className="text-slate-400 text-lg max-w-2xl leading-relaxed">
            Unified database for Movies, TV Dramas, and Anime. Manage distribution, broadcasting schedules, and personnel.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Suspense fallback={<div className="w-24 h-8 bg-slate-900 animate-pulse rounded-lg"></div>}>
            <ToggleView />
          </Suspense>
          <Link
            href="/works/new"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
          >
            + New Work
          </Link>
        </div>
      </section>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {works.map((work: any) => (
            <Link
              key={work.id}
              href={`/works/${work.id}`}
              className="group relative flex flex-col p-6 rounded-2xl border border-slate-800 bg-slate-900/40 hover:bg-slate-800/60 hover:border-slate-700 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex gap-2">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border tracking-widest uppercase ${work.medium?.name === 'Movie' ? 'text-blue-400 border-blue-500/30 bg-blue-500/5' :
                    work.medium?.name === 'Drama' ? 'text-rose-400 border-rose-500/30 bg-rose-500/5' :
                      'text-emerald-400 border-emerald-500/30 bg-emerald-500/5'
                    }`}>
                    {work.medium?.name || 'Unknown'}
                  </span>
                  {work.style && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full border tracking-widest uppercase text-slate-400 border-slate-700 bg-slate-800/50">
                      {work.style.name}
                    </span>
                  )}
                </div>
                <span className="text-yellow-500 font-bold flex items-center gap-1 text-sm bg-yellow-500/10 px-2 py-0.5 rounded">
                  ★ {work.rating}
                </span>
              </div>

              <h2 className="text-2xl font-bold mb-3 group-hover:text-cyan-400 transition-colors leading-tight">
                {work.title}
              </h2>

              <p className="text-sm text-slate-400 line-clamp-2 mb-6 flex-grow">
                {work.description}
              </p>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-800/50">
                <span className="text-xs font-medium text-slate-500">{work.provider?.name || 'No Provider'}</span>
                <span className="text-xs text-slate-600 italic">{work.releaseYear}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-800">
                <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-widest">Title</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-widest">Medium</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-widest">Year</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-widest">Provider</th>
                <th className="px-6 py-4 text-xs font-black uppercase text-slate-500 tracking-widest">Rating</th>
              </tr>
            </thead>
            <tbody>
              {works.map((work: any) => (
                <tr key={work.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-4 flex items-center gap-2">
                    <Link href={`/works/${work.id}`} className="font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">
                      {work.title}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${work.medium?.name === 'Movie' ? 'text-blue-400 border-blue-500/30' :
                      work.medium?.name === 'Drama' ? 'text-rose-400 border-rose-500/30' :
                        'text-emerald-400 border-emerald-500/30'
                      }`}>
                      {work.medium?.name || 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-400">{work.releaseYear}</td>
                  <td className="px-6 py-4 text-sm text-slate-400">{work.provider?.name || '-'}</td>
                  <td className="px-6 py-4 font-bold text-yellow-500">★ {work.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
