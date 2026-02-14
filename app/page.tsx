import Link from 'next/link';
import { getWorks } from '@/lib/data';

export default async function Home() {
  const works = await getWorks();

  return (
    <div className="space-y-10">
      <section className="border-b border-slate-800 pb-10">
        <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight">Media Registry</h1>
        <p className="text-slate-400 text-lg max-w-2xl">
          Unified database for Movies, TV Dramas, and Anime. Manage distribution, broadcasting schedules, and personnel.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {works.map((work) => (
          <Link
            key={work.id}
            href={`/works/${work.id}`}
            className="group relative flex flex-col p-6 rounded-2xl border border-slate-800 bg-slate-900/40 hover:bg-slate-800/60 hover:border-slate-700 transition-all duration-300"
          >
            <div className="flex justify-between items-start mb-6">
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border tracking-widest uppercase ${work.type === 'Movie' ? 'text-blue-400 border-blue-500/30 bg-blue-500/5' :
                  work.type === 'Drama' ? 'text-rose-400 border-rose-500/30 bg-rose-500/5' :
                    'text-emerald-400 border-emerald-500/30 bg-emerald-500/5'
                }`}>
                {work.type}
              </span>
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
              <span className="text-xs font-medium text-slate-500">{work.provider}</span>
              <span className="text-xs text-slate-600 italic">{work.releaseYear}</span>
            </div>

            {/* Hover Indicator */}
            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-2 group-hover:translate-x-0">
              <span className="text-cyan-400 text-xl">→</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
