'use client';

import { updatePerson } from '@/lib/actions';
import { useState, useEffect } from 'react';

interface Master {
    id: string;
    name: string;
}

interface Work {
    id: string;
    title: string;
}

interface Credit {
    workId: string;
    positionId: string;
    subRoleId?: string;
    characterName?: string;
}

export function EditPersonForm({
    person,
    allWorks,
    positions,
    subRoles
}: {
    person: any;
    allWorks: Work[];
    positions: Master[];
    subRoles: Master[];
}) {
    const [defaultRole, setDefaultRole] = useState(person.defaultRole || 'Actor');

    const [credits, setCredits] = useState<Credit[]>(
        person.credits?.map((c: any) => ({
            workId: c.workId,
            positionId: c.positionId,
            subRoleId: c.subRoleId || '',
            characterName: c.characterName || ''
        })) || []
    );
    const [creditsJson, setCreditsJson] = useState('');

    useEffect(() => {
        setCreditsJson(JSON.stringify(credits));
    }, [credits]);

    const addWork = () => {
        const actorPos = positions.find(p => p.name === 'Actor');
        setCredits([...credits, {
            workId: allWorks[0]?.id || '',
            positionId: actorPos?.id || positions[0]?.id || '',
            subRoleId: '',
            characterName: ''
        }]);
    };

    const removeWork = (index: number) => {
        const newCredits = [...credits];
        newCredits.splice(index, 1);
        setCredits(newCredits);
    };

    const updateCredit = (index: number, field: keyof Credit, value: string) => {
        const newCredits = [...credits];
        newCredits[index] = { ...newCredits[index], [field]: value };
        setCredits(newCredits);
    };

    return (
        <form action={updatePerson.bind(null, person.id)} className="space-y-8 max-w-4xl mx-auto pb-20">
            <input type="hidden" name="creditsJson" value={creditsJson} />

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <h2 className="text-xl font-bold text-slate-200 border-b border-slate-800 pb-4">Basic Information</h2>

                <div className="space-y-2">
                    <label htmlFor="person-name" className="text-xs font-bold uppercase tracking-widest text-slate-500">Name</label>
                    <input
                        id="person-name"
                        name="name"
                        defaultValue={person.name}
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                    />
                </div>

                <div className="space-y-2">
                    <label htmlFor="defaultRole" className="text-xs font-bold uppercase tracking-widest text-slate-500">Default Role</label>
                    <select
                        id="defaultRole"
                        name="defaultRole"
                        value={defaultRole}
                        onChange={(e) => setDefaultRole(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                    >
                        {['Actor', 'Director', 'Voice Actor', 'Producer', 'Writer'].map(r => (
                            <option key={r} value={r}>{r}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label htmlFor="bio" className="text-xs font-bold uppercase tracking-widest text-slate-500">Bio</label>
                    <textarea
                        id="bio"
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
                    {credits.map((credit, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-4 bg-slate-950/50 rounded-2xl border border-slate-800 group hover:border-indigo-500/30 transition-all">
                            <div className="md:col-span-4">
                                <label className="text-[8px] uppercase font-black text-slate-600 block mb-1">Work</label>
                                <select
                                    value={credit.workId}
                                    onChange={(e) => updateCredit(index, 'workId', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    <option value="" disabled>Select Work...</option>
                                    {allWorks.map(w => (
                                        <option key={w.id} value={w.id}>{w.title}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[8px] uppercase font-black text-slate-600 block mb-1">Position</label>
                                <select
                                    value={credit.positionId}
                                    onChange={(e) => updateCredit(index, 'positionId', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    {positions.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[8px] uppercase font-black text-slate-600 block mb-1">Sub Role</label>
                                <select
                                    value={credit.subRoleId}
                                    onChange={(e) => updateCredit(index, 'subRoleId', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    <option value="">N/A</option>
                                    {subRoles.map(s => (
                                        <option key={s.id} value={s.id}>{s.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="md:col-span-3">
                                <label className="text-[8px] uppercase font-black text-slate-600 block mb-1">Character / Note</label>
                                <input
                                    placeholder="Character Name..."
                                    value={credit.characterName}
                                    onChange={(e) => updateCredit(index, 'characterName', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 outline-none text-slate-300"
                                />
                            </div>
                            <div className="md:col-span-1 text-center">
                                <button
                                    type="button"
                                    onClick={() => removeWork(index)}
                                    className="text-red-500 hover:text-red-400 font-bold p-2 hover:bg-red-500/10 rounded-full transition-all"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}

                    {credits.length === 0 && (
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
