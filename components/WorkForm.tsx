'use client';

import { createWork, searchWikipediaAction, getWikipediaDetailsAction } from '@/lib/actions';
import { useState, useRef, useEffect } from 'react';
import type { WikipediaSearchResult } from '@/lib/wikipedia';

export function WorkForm({ masters }: { masters: any }) {
    const { mediums, styles, positions, subRoles, providers, genres } = masters;

    const [titleQuery, setTitleQuery] = useState('');
    const [description, setDescription] = useState('');
    const [releaseYear, setReleaseYear] = useState(new Date().getFullYear().toString());
    const [mediumId, setMediumId] = useState(mediums[0]?.id || '');
    const [styleId, setStyleId] = useState(styles[0]?.id || '');
    const [providerId, setProviderId] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [broadcastDay, setBroadcastDay] = useState('');
    const [broadcastTime, setBroadcastTime] = useState('');
    const [wikipediaUrl, setWikipediaUrl] = useState('');

    const [extractedDirectors, setExtractedDirectors] = useState<string[]>([]);
    const [extractedCast, setExtractedCast] = useState<string[]>([]);
    const [selectedDirectors, setSelectedDirectors] = useState<Set<string>>(new Set());
    const [selectedCast, setSelectedCast] = useState<Set<string>>(new Set());
    const [newProviderName, setNewProviderName] = useState('');
    const [newProviderWikiUrl, setNewProviderWikiUrl] = useState('');

    const [searchResults, setSearchResults] = useState<WikipediaSearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    // Close results when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setShowResults(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSearch = async () => {
        if (!titleQuery.trim()) return;
        setIsSearching(true);
        setShowResults(true);
        try {
            const results = await searchWikipediaAction(titleQuery);
            setSearchResults(results);
        } catch (error) {
            console.error(error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleSelectResult = async (pageId: number) => {
        setIsSearching(true);
        try {
            const details = await getWikipediaDetailsAction(pageId);
            if (details) {
                setTitleQuery(details.title);
                setDescription(details.extract);

                const info = details.infobox;
                if (info) {
                    if (info.releaseYear) setReleaseYear(info.releaseYear.toString());

                    if (info.provider) {
                        const pName = info.provider;
                        const foundProvider = providers.find((p: any) => p.name.includes(pName) || pName.includes(p.name));
                        if (foundProvider) {
                            setProviderId(foundProvider.id);
                            setNewProviderName('');
                            setNewProviderWikiUrl('');
                        } else {
                            setProviderId('');
                            setNewProviderName(pName);
                            setNewProviderWikiUrl(info.providerWikiUrl || '');
                        }
                    }

                    if (info.medium) {
                        const mName = info.medium.toLowerCase();
                        const foundMedium = mediums.find((m: any) => m.name.toLowerCase() === mName);
                        if (foundMedium) setMediumId(foundMedium.id);
                    }

                    if (info.style) {
                        const sName = info.style.toLowerCase();
                        const foundStyle = styles.find((s: any) => s.name.toLowerCase() === sName);
                        if (foundStyle) setStyleId(foundStyle.id);
                    }

                    if (info.startDate) setStartDate(info.startDate);
                    if (info.endDate) setEndDate(info.endDate);
                    if (info.broadcastDay) setBroadcastDay(info.broadcastDay);
                    if (info.broadcastTime) setBroadcastTime(info.broadcastTime);

                    if (info.directors) {
                        setExtractedDirectors(info.directors);
                        setSelectedDirectors(new Set(info.directors));
                    }
                    if (info.cast) {
                        setExtractedCast(info.cast);
                        setSelectedCast(new Set());
                    }
                }
                if (details.wikipediaUrl) setWikipediaUrl(details.wikipediaUrl);
                setShowResults(false);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <form action={createWork} className="space-y-6 max-w-2xl mx-auto p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl">
            <input type="hidden" name="newProviderName" value={newProviderName} />
            <input type="hidden" name="newProviderWikiUrl" value={newProviderWikiUrl} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2 relative" ref={searchRef}>
                    <div className="flex justify-between items-end">
                        <label htmlFor="work-title" className="text-xs font-bold uppercase tracking-widest text-slate-500">
                            Work Title
                        </label>
                        <button
                            type="button"
                            onClick={handleSearch}
                            disabled={isSearching}
                            className="text-[10px] bg-indigo-500/20 hover:bg-indigo-500/40 text-indigo-300 px-2 py-1 rounded transition-colors disabled:opacity-50"
                        >
                            {isSearching ? 'Searching...' : 'Search Wikipedia'}
                        </button>
                    </div>
                    <input
                        id="work-title"
                        name="title"
                        required
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="e.g. Interstellar"
                        value={titleQuery}
                        onChange={(e) => setTitleQuery(e.target.value)}
                    />

                    {showResults && searchResults.length > 0 && (
                        <div className="absolute z-10 w-full mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                            {searchResults.map((result) => (
                                <button
                                    key={result.pageid}
                                    type="button"
                                    onClick={() => handleSelectResult(result.pageid)}
                                    className="w-full text-left px-4 py-3 hover:bg-slate-800 transition-colors border-b border-slate-800 last:border-0"
                                >
                                    <div className="font-bold text-slate-200">{result.title}</div>
                                    <div className="text-xs text-slate-500 truncate" dangerouslySetInnerHTML={{ __html: result.snippet }} />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="space-y-2 md:col-span-2">
                    <label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-slate-500">Description</label>
                    <textarea
                        id="description"
                        name="description"
                        rows={3}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                        placeholder="Write a brief overview..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Medium</label>
                    <select
                        name="mediumId"
                        value={mediumId}
                        onChange={(e) => setMediumId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                    >
                        {mediums.map((m: any) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Style</label>
                    <select
                        name="styleId"
                        value={styleId}
                        onChange={(e) => setStyleId(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                    >
                        {styles.map((s: any) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label htmlFor="releaseYear" className="text-xs font-bold uppercase tracking-widest text-slate-500">Release Year</label>
                    <input
                        id="releaseYear"
                        name="releaseYear"
                        type="number"
                        value={releaseYear}
                        onChange={(e) => setReleaseYear(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                    />
                </div>

                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Provider</label>
                        {newProviderName && (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-bold">NEW: {newProviderName}</span>
                        )}
                    </div>
                    <select
                        name="providerId"
                        value={providerId}
                        onChange={(e) => {
                            setProviderId(e.target.value);
                            if (e.target.value) {
                                setNewProviderName('');
                                setNewProviderWikiUrl('');
                            }
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                    >
                        <option value="">Select Provider...</option>
                        {providers.map((p: any) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Start Date</label>
                    <input
                        name="startDate"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">End Date</label>
                    <input
                        name="endDate"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Broadcast Day</label>
                    <select
                        name="broadcastDay"
                        value={broadcastDay}
                        onChange={(e) => setBroadcastDay(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
                    >
                        <option value="">N/A</option>
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>
                </div>

                <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Broadcast Time</label>
                    <input
                        name="broadcastTime"
                        type="time"
                        value={broadcastTime}
                        onChange={(e) => setBroadcastTime(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm"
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
                    />
                </div>

                <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Wikipedia URL</label>
                    <input
                        name="wikipediaUrl"
                        type="url"
                        value={wikipediaUrl}
                        onChange={(e) => setWikipediaUrl(e.target.value)}
                        placeholder="https://ja.wikipedia.org/wiki/..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none"
                    />
                </div>

                <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Genres</label>
                    <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-slate-950 border border-slate-800">
                        {genres.map((g: any) => (
                            <label key={g.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/50 hover:bg-indigo-500/20 hover:border-indigo-500/50 cursor-pointer transition-all select-none">
                                <input type="checkbox" name="genres" value={g.id} className="accent-indigo-500" />
                                <span className="text-sm font-medium text-slate-300">{g.name}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {/* Wiki Extracts */}
            {(extractedDirectors.length > 0 || extractedCast.length > 0) && (
                <div className="space-y-4 p-6 rounded-3xl bg-indigo-500/5 border border-indigo-500/10">
                    <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400">Extracted from Wikipedia</h3>

                    {extractedDirectors.length > 0 && (
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Directors</label>
                            <div className="flex flex-wrap gap-2">
                                {extractedDirectors.map(d => (
                                    <label key={d} className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-all ${selectedDirectors.has(d) ? 'bg-indigo-500 border-indigo-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-indigo-500/50'}`}>
                                        <input type="checkbox" checked={selectedDirectors.has(d)} onChange={() => {
                                            const next = new Set(selectedDirectors);
                                            if (next.has(d)) next.delete(d); else next.add(d);
                                            setSelectedDirectors(next);
                                        }} className="hidden" />
                                        {d}
                                    </label>
                                ))}
                            </div>
                            {Array.from(selectedDirectors).map(d => <input key={d} type="hidden" name="newDirectors" value={d} />)}
                        </div>
                    )}

                    {extractedCast.length > 0 && (
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Cast Members</label>
                            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-1">
                                {extractedCast.map(c => (
                                    <label key={c} className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer transition-all ${selectedCast.has(c) ? 'bg-cyan-500 border-cyan-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-cyan-500/50'}`}>
                                        <input type="checkbox" checked={selectedCast.has(c)} onChange={() => {
                                            const next = new Set(selectedCast);
                                            if (next.has(c)) next.delete(c); else next.add(c);
                                            setSelectedCast(next);
                                        }} className="hidden" />
                                        {c}
                                    </label>
                                ))}
                            </div>
                            {Array.from(selectedCast).map(c => <input key={c} type="hidden" name="newCast" value={c} />)}
                        </div>
                    )}
                </div>
            )}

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
