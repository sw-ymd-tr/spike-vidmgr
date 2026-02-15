'use client';

import { createWork } from '@/lib/actions';
import { useState } from 'react';

export function WorkForm({ genres }: { genres: any[] }) {
    const [type, setType] = useState('Movie');

    return (
        <form action={createWork} className="space-y-6 max-w-2xl mx-auto p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Work Title</label>
                    <input
                        name="title"
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="e.g. Interstellar"
                    />
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Description</label>
                    <textarea
                        name="description"
                        rows={3}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="Write a brief overview..."
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Type</label>
                    <select
                        name="type"
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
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
                        defaultValue={new Date().getFullYear()}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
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
                                    placeholder="Start Date"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
                                />
                                <span className="self-center text-slate-600">~</span>
                                <input
                                    name="endDate"
                                    type="date"
                                    placeholder="End Date"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Broadcast Schedule</label>
                            <div className="flex gap-2">
                                <select
                                    name="broadcastDay"
                                    className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
                                >
                                    <option value="">Day...</option>
                                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                                        <option key={d} value={d}>{d}</option>
                                    ))}
                                </select>
                                <input
                                    name="broadcastTime"
                                    type="time"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
                                />
                            </div>
                        </div>
                    </>
                )}

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Provider / Distributor</label>
                    <input
                        name="provider"
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="Warner Bros, Netflix, etc."
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Rating (0-10)</label>
                    <input
                        name="rating"
                        type="number"
                        step="0.1"
                        max="10"
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="8.5"
                    />
                </div>

                <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Genres</label>
                    <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800">
                        {genres.map(g => (
                            <label key={g.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-indigo-500/20 hover:border-indigo-500/50 cursor-pointer transition-all select-none">
                                <input type="checkbox" name="genres" value={g.id} className="accent-indigo-500" />
                                <span className="text-sm font-medium text-slate-300">{g.name}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-indigo-500/5 border border-indigo-500/20 p-4 rounded-xl text-xs text-indigo-300">
                Note: Lead actors and Directors can be linked in the management view after registration.
            </div>

            <div className="pt-6">
                <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black py-4 rounded-xl transition-all shadow-xl shadow-indigo-500/20 active:scale-[0.98]"
                >
                    REGISTER WORK
                </button>
            </div>
        </form>
    );
}
