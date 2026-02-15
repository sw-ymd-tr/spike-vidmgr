'use client';

import { updateWork } from '@/lib/actions';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Person {
    id: string;
    name: string;
    defaultRole?: string;
}

interface Genre {
    id: string;
    name: string;
}

interface CastMember {
    personId: string;
    role: string;
    characterName: string;
}

export function EditWorkForm({
    work,
    genres,
    persons
}: {
    work: any;
    genres: Genre[];
    persons: Person[]
}) {
    const router = useRouter();
    const [type, setType] = useState(work.type);
    const [selectedCast, setSelectedCast] = useState<CastMember[]>(
        work.cast.map((c: any) => ({
            personId: c.personId,
            role: c.role,
            characterName: c.characterName
        }))
    );
    const [castJson, setCastJson] = useState('');

    useEffect(() => {
        setCastJson(JSON.stringify(selectedCast));
    }, [selectedCast]);

    const addCastMember = () => {
        setSelectedCast([...selectedCast, { personId: persons[0]?.id || '', role: 'Supporting', characterName: '' }]);
    };

    const removeCastMember = (index: number) => {
        const newCast = [...selectedCast];
        newCast.splice(index, 1);
        setSelectedCast(newCast);
    };

    const updateCastMember = (index: number, field: keyof CastMember, value: string) => {
        const newCast = [...selectedCast];
        newCast[index] = { ...newCast[index], [field]: value };
        setSelectedCast(newCast);
    };

    return (
        <form action={updateWork.bind(null, work.id)} className="space-y-8 max-w-4xl mx-auto pb-20">
            <input type="hidden" name="castJson" value={castJson} />

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <h2 className="text-xl font-bold text-slate-200 border-b border-slate-800 pb-4">Basic Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Work Title</label>
                        <input
                            name="title"
                            defaultValue={work.title}
                            required
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Description</label>
                        <textarea
                            name="description"
                            defaultValue={work.description}
                            rows={3}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Type</label>
                        <select
                            name="type"
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        >
                            <option value="Movie">Movie</option>
                            <option value="Drama">Drama</option>
                            <option value="Anime">Anime</option>
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">
                            {type === 'Movie' ? 'Release Year' : 'Start Year'}
                        </label>
                        <input
                            name="releaseYear"
                            type="number"
                            defaultValue={work.releaseYear}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Provider / Distributor</label>
                        <input
                            name="provider"
                            defaultValue={work.provider}
                            required
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Rating (0-10)</label>
                        <input
                            name="rating"
                            type="number"
                            step="0.1"
                            max="10"
                            defaultValue={work.rating}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    {type !== 'Movie' && (
                        <>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Broadcasting Dates</label>
                                <div className="flex gap-2">
                                    <input
                                        name="startDate"
                                        type="date"
                                        defaultValue={work.startDate?.split('T')[0]} // Simple date handling
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm text-slate-200"
                                    />
                                    <span className="self-center text-slate-600">~</span>
                                    <input
                                        name="endDate"
                                        type="date"
                                        defaultValue={work.endDate?.split('T')[0]}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm text-slate-200"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Broadcast Schedule</label>
                                <div className="flex gap-2">
                                    <select
                                        name="broadcastDay"
                                        defaultValue={work.broadcastDay}
                                        className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm text-slate-200"
                                    >
                                        <option value="">Day...</option>
                                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                    <input
                                        name="broadcastTime"
                                        type="time"
                                        defaultValue={work.broadcastTime}
                                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm text-slate-200"
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </section>

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <h2 className="text-xl font-bold text-slate-200 border-b border-slate-800 pb-4">Genres & Personnel</h2>

                <div className="space-y-4">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Genres</label>
                    <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800">
                        {genres.map(g => (
                            <label key={g.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-indigo-500/20 hover:border-indigo-500/50 cursor-pointer transition-all select-none">
                                <input
                                    type="checkbox"
                                    name="genres"
                                    value={g.id}
                                    defaultChecked={work.genres.some((wg: any) => wg.id === g.id)}
                                    className="accent-indigo-500"
                                />
                                <span className="text-sm font-medium text-slate-300">{g.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Directors</label>
                    <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800 max-h-48 overflow-y-auto">
                        {persons.filter(p => !p.defaultRole || p.defaultRole === 'Director').map(p => (
                            <label key={p.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-emerald-500/20 hover:border-emerald-500/50 cursor-pointer transition-all select-none">
                                <input
                                    type="checkbox"
                                    name="directors"
                                    value={p.id}
                                    defaultChecked={work.directors.some((d: any) => d.id === p.id)}
                                    className="accent-emerald-500"
                                />
                                <span className="text-sm font-medium text-slate-300">{p.name}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </section>

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h2 className="text-xl font-bold text-slate-200">Cast Members</h2>
                    <button
                        type="button"
                        onClick={addCastMember}
                        className="text-xs font-bold bg-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-500 text-white transition-colors"
                    >
                        + Add Member
                    </button>
                </div>

                <div className="space-y-3">
                    {selectedCast.map((cast, index) => (
                        <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 bg-slate-950/50 rounded-xl border border-slate-800">
                            <div className="sm:col-span-5">
                                <select
                                    value={cast.personId}
                                    onChange={(e) => updateCastMember(index, 'personId', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    <option value="" disabled>Select Person</option>
                                    {persons.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.defaultRole})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="sm:col-span-3">
                                <select
                                    value={cast.role}
                                    onChange={(e) => updateCastMember(index, 'role', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    <option value="Lead">Lead</option>
                                    <option value="Supporting">Supporting</option>
                                    <option value="Guest">Guest</option>
                                    <option value="Voice">Voice</option>
                                </select>
                            </div>
                            <div className="sm:col-span-3">
                                <input
                                    placeholder="Character Name"
                                    value={cast.characterName}
                                    onChange={(e) => updateCastMember(index, 'characterName', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-slate-300"
                                />
                            </div>
                            <div className="sm:col-span-1 text-center">
                                <button
                                    type="button"
                                    onClick={() => removeCastMember(index)}
                                    className="text-red-500 hover:text-red-400 font-bold p-1"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}

                    {selectedCast.length === 0 && (
                        <p className="text-center text-slate-500 text-sm py-4 italic">No cast members added.</p>
                    )}
                </div>
            </section>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-slate-950/80 backdrop-blur-lg border-t border-slate-800 flex justify-center z-50">
                <button
                    type="submit"
                    className="w-full max-w-md bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-emerald-500/20 active:scale-[0.98]"
                >
                    SAVE CHANGES
                </button>
            </div>
        </form>
    );
}
