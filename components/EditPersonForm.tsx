'use client';

import { updatePerson } from '@/lib/actions';
import { useState, useEffect } from 'react';

interface Work {
    id: string;
    title: string;
}

interface PersonWork {
    workId: string;
    role: string;
    characterName: string;
}

export function EditPersonForm({ person, allWorks }: { person: any; allWorks: Work[] }) {
    const [defaultRole, setDefaultRole] = useState(person.defaultRole || 'Actor');

    // Initialize filmography from person's existing works
    // Note: This logic assumes 'person.works' contains array of works with 'cast' array inside, 
    // or we transform it before passing. The current getWorksByPerson returns works including casts.
    // We need to filter the specific cast entry for this person.
    const initialWorks = person.works?.map((w: any) => {
        // Find cast entry for this person if exists
        const castEntry = w.cast?.find((c: any) => c.personId === person.id);
        const directorEntry = w.directors?.find((d: any) => d.id === person.id);

        return {
            workId: w.id,
            role: castEntry ? castEntry.role : (directorEntry ? 'Director' : 'Actor'),
            characterName: castEntry ? castEntry.characterName : ''
        };
    }) || [];

    const [filmography, setFilmography] = useState<PersonWork[]>(initialWorks);
    const [filmographyJson, setFilmographyJson] = useState('');

    useEffect(() => {
        setFilmographyJson(JSON.stringify(filmography));
    }, [filmography]);

    const addWork = () => {
        setFilmography([...filmography, { workId: allWorks[0]?.id || '', role: 'Supporting', characterName: '' }]);
    };

    const removeWork = (index: number) => {
        const newWorks = [...filmography];
        newWorks.splice(index, 1);
        setFilmography(newWorks);
    };

    const updateWork = (index: number, field: keyof PersonWork, value: string) => {
        const newWorks = [...filmography];
        newWorks[index] = { ...newWorks[index], [field]: value };
        setFilmography(newWorks);
    };

    return (
        <form action={updatePerson.bind(null, person.id)} className="space-y-8 max-w-4xl mx-auto pb-20">
            <input type="hidden" name="filmographyJson" value={filmographyJson} />

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <h2 className="text-xl font-bold text-slate-200 border-b border-slate-800 pb-4">Basic Information</h2>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Name</label>
                    <input
                        name="name"
                        defaultValue={person.name}
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Default Role</label>
                    <select
                        name="defaultRole"
                        value={defaultRole}
                        onChange={(e) => setDefaultRole(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                    >
                        <option value="Actor">Actor</option>
                        <option value="Director">Director</option>
                        <option value="Voice Actor">Voice Actor</option>
                        <option value="Producer">Producer</option>
                        <option value="Writer">Writer</option>
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Bio</label>
                    <textarea
                        name="bio"
                        defaultValue={person.bio || ''}
                        rows={4}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                    />
                </div>
            </section>

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h2 className="text-xl font-bold text-slate-200">Filmography / Works</h2>
                    <button
                        type="button"
                        onClick={addWork}
                        className="text-xs font-bold bg-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-500 text-white transition-colors"
                    >
                        + Add Work
                    </button>
                </div>

                <div className="space-y-3">
                    {filmography.map((work, index) => (
                        <div key={index} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 bg-slate-950/50 rounded-xl border border-slate-800">
                            <div className="sm:col-span-5">
                                <select
                                    value={work.workId}
                                    onChange={(e) => updateWork(index, 'workId', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    <option value="" disabled>Select Work</option>
                                    {allWorks.map(w => (
                                        <option key={w.id} value={w.id}>{w.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="sm:col-span-3">
                                <select
                                    value={work.role}
                                    onChange={(e) => updateWork(index, 'role', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    <option value="Lead">Lead</option>
                                    <option value="Supporting">Supporting</option>
                                    <option value="Guest">Guest</option>
                                    <option value="Voice">Voice</option>
                                    <option value="Director">Director</option>
                                </select>
                            </div>
                            <div className="sm:col-span-3">
                                <input
                                    placeholder="Character Name (if Actor)"
                                    value={work.characterName || ''}
                                    disabled={work.role === 'Director'}
                                    onChange={(e) => updateWork(index, 'characterName', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none text-slate-300 disabled:opacity-50"
                                />
                            </div>
                            <div className="sm:col-span-1 text-center">
                                <button
                                    type="button"
                                    onClick={() => removeWork(index)}
                                    className="text-red-500 hover:text-red-400 font-bold p-1"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}

                    {filmography.length === 0 && (
                        <p className="text-center text-slate-500 text-sm py-4 italic">No works linked.</p>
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
