'use client';

import { updateWork, searchWikipediaAction, getWikipediaDetailsAction, getWikipediaDetailsByUrlAction } from '@/lib/actions';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { WikipediaSearchResult } from '@/lib/wikipedia';

interface Master {
    id: string;
    name: string;
}

interface Person {
    id: string;
    name: string;
    defaultRole?: string;
}

interface Credit {
    personId: string;
    positionId: string;
    subRoleId?: string;
    characterName?: string;
}

export function EditWorkForm({
    work,
    mediums,
    styles,
    positions,
    subRoles,
    providers,
    genres,
    persons
}: {
    work: any;
    mediums: Master[];
    styles: Master[];
    positions: Master[];
    subRoles: Master[];
    providers: Master[];
    genres: Master[];
    persons: Person[]
}) {
    const router = useRouter();
    const [title, setTitle] = useState(work.title);
    const [description, setDescription] = useState(work.description || '');
    const [mediumId, setMediumId] = useState(work.mediumId || '');
    const [styleId, setStyleId] = useState(work.styleId || '');
    const [releaseYear, setReleaseYear] = useState(work.releaseYear?.toString() || '');
    const [providerId, setProviderId] = useState(work.providerId || '');
    const [rating, setRating] = useState(work.rating?.toString() || '');
    const [startDate, setStartDate] = useState(work.startDate?.split('T')[0] || '');
    const [endDate, setEndDate] = useState(work.endDate?.split('T')[0] || '');
    const [broadcastDay, setBroadcastDay] = useState(work.broadcastDay || '');
    const [broadcastTime, setBroadcastTime] = useState(work.broadcastTime || '');
    const [wikipediaUrl, setWikipediaUrl] = useState(work.wikipediaUrl || '');

    // Wikipedia Search States
    const [titleQuery, setTitleQuery] = useState(work.title);
    const [searchResults, setSearchResults] = useState<WikipediaSearchResult[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef<HTMLDivElement>(null);

    // Wikipedia Extraction States
    const [extractedDirectors, setExtractedDirectors] = useState<string[]>([]);
    const [extractedCast, setExtractedCast] = useState<string[]>([]);
    const [selectedDirectors, setSelectedDirectors] = useState<Set<string>>(new Set());
    const [selectedCastNames, setSelectedCastNames] = useState<Set<string>>(new Set());
    const [pendingWikiData, setPendingWikiData] = useState<any>(null);
    const [newProviderName, setNewProviderName] = useState('');
    const [newProviderWikiUrl, setNewProviderWikiUrl] = useState('');

    const [selectedCredits, setSelectedCredits] = useState<Credit[]>(
        work.credits.map((c: any) => ({
            personId: c.personId,
            positionId: c.positionId,
            subRoleId: c.subRoleId || '',
            characterName: c.characterName || ''
        }))
    );
    const [creditsJson, setCreditsJson] = useState('');

    useEffect(() => {
        setCreditsJson(JSON.stringify(selectedCredits));
    }, [selectedCredits]);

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
        setShowResults(false);
        try {
            const details = await getWikipediaDetailsAction(pageId);
            if (details) {
                setPendingWikiData(details);
                if (details.infobox?.directors) {
                    setExtractedDirectors(details.infobox.directors);
                    setSelectedDirectors(new Set(details.infobox.directors));
                }
                if (details.infobox?.cast) {
                    setExtractedCast(details.infobox.cast);
                    setSelectedCastNames(new Set());
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleFetchByUrl = async () => {
        if (!wikipediaUrl) return;
        setIsSearching(true);
        try {
            const details = await getWikipediaDetailsByUrlAction(wikipediaUrl);
            if (details) {
                setPendingWikiData(details);
                if (details.infobox?.directors) {
                    setExtractedDirectors(details.infobox.directors);
                    setSelectedDirectors(new Set(details.infobox.directors));
                }
                if (details.infobox?.cast) {
                    setExtractedCast(details.infobox.cast);
                    setSelectedCastNames(new Set());
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleApplyWikiData = (fieldsToUpdate: string[]) => {
        if (!pendingWikiData) return;

        if (fieldsToUpdate.includes('title')) setTitle(pendingWikiData.title);
        if (fieldsToUpdate.includes('description')) setDescription(pendingWikiData.extract);
        const info = pendingWikiData.infobox;
        if (info) {
            if (fieldsToUpdate.includes('releaseYear') && info.releaseYear)
                setReleaseYear(info.releaseYear.toString());

            if (fieldsToUpdate.includes('startDate') && info.startDate)
                setStartDate(info.startDate);
            if (fieldsToUpdate.includes('endDate') && info.endDate)
                setEndDate(info.endDate);
            if (fieldsToUpdate.includes('broadcastDay') && info.broadcastDay)
                setBroadcastDay(info.broadcastDay);
            if (fieldsToUpdate.includes('broadcastTime') && info.broadcastTime)
                setBroadcastTime(info.broadcastTime);

            if (fieldsToUpdate.includes('mediumId')) {
                const match = mediums.find(m => m.name.toLowerCase() === info.medium?.toLowerCase());
                if (match) setMediumId(match.id);
            }
            if (fieldsToUpdate.includes('styleId')) {
                const match = styles.find(s => s.name.toLowerCase() === info.style?.toLowerCase());
                if (match) setStyleId(match.id);
            }
            if (fieldsToUpdate.includes('providerId') && info.provider) {
                const pName = info.provider;
                const match = providers.find(p => p.name.includes(pName) || pName.includes(p.name));
                if (match) {
                    setProviderId(match.id);
                    setNewProviderName('');
                    setNewProviderWikiUrl('');
                } else {
                    setProviderId('');
                    setNewProviderName(pName);
                    setNewProviderWikiUrl(info.providerWikiUrl || '');
                }
            }
        }
        if (fieldsToUpdate.includes('wikipediaUrl') && pendingWikiData.wikipediaUrl)
            setWikipediaUrl(pendingWikiData.wikipediaUrl);

        setPendingWikiData(null);
    };

    const toggleDirector = (name: string) => {
        const newSet = new Set(selectedDirectors);
        if (newSet.has(name)) newSet.delete(name);
        else newSet.add(name);
        setSelectedDirectors(newSet);
    };

    const toggleExtractedCast = (name: string) => {
        const newSet = new Set(selectedCastNames);
        if (newSet.has(name)) newSet.delete(name);
        else newSet.add(name);
        setSelectedCastNames(newSet);
    };

    const addCredit = () => {
        const actorPos = positions.find(p => p.name === 'Actor');
        setSelectedCredits([...selectedCredits, {
            personId: persons[0]?.id || '',
            positionId: actorPos?.id || positions[0]?.id || '',
            subRoleId: '',
            characterName: ''
        }]);
    };

    const removeCredit = (index: number) => {
        const newCredits = [...selectedCredits];
        newCredits.splice(index, 1);
        setSelectedCredits(newCredits);
    };

    const updateCredit = (index: number, field: keyof Credit, value: string) => {
        const newCredits = [...selectedCredits];
        newCredits[index] = { ...newCredits[index], [field]: value };
        setSelectedCredits(newCredits);
    };

    return (
        <form action={updateWork.bind(null, work.id)} className="space-y-8 max-w-4xl mx-auto pb-20">
            <input type="hidden" name="creditsJson" value={creditsJson} />
            <input type="hidden" name="newProviderName" value={newProviderName} />
            <input type="hidden" name="newProviderWikiUrl" value={newProviderWikiUrl} />

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h2 className="text-xl font-bold text-slate-200">Basic Information</h2>
                    <div className="flex items-center gap-4" ref={searchRef}>
                        <div className="relative group">
                            <input
                                value={titleQuery}
                                onChange={(e) => setTitleQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSearch();
                                    }
                                }}
                                placeholder="Search Wiki..."
                                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs focus:border-indigo-500 outline-none w-48 transition-all focus:w-64"
                            />
                            <button
                                type="button"
                                onClick={handleSearch}
                                disabled={isSearching}
                                className="absolute right-1 top-1 bg-indigo-600 hover:bg-indigo-500 text-white p-1 rounded-md transition-colors disabled:opacity-50"
                            >
                                {isSearching ? '...' : '🔍'}
                            </button>

                            {showResults && searchResults.length > 0 && (
                                <div className="absolute z-50 w-80 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                                    {searchResults.map((result) => (
                                        <button
                                            key={result.pageid}
                                            type="button"
                                            onClick={() => handleSelectResult(result.pageid)}
                                            className="w-full text-left px-4 py-3 hover:bg-slate-800 transition-colors border-b border-slate-800 last:border-0"
                                        >
                                            <div className="font-bold text-slate-200 text-sm">{result.title}</div>
                                            <div
                                                className="text-[10px] text-slate-500 truncate"
                                                dangerouslySetInnerHTML={{ __html: result.snippet }}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                        {wikipediaUrl && (
                            <button
                                type="button"
                                onClick={handleFetchByUrl}
                                disabled={isSearching}
                                className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-bold transition-all border border-slate-700 disabled:opacity-50 whitespace-nowrap"
                                title="Fetch data using the registered Wikipedia URL"
                            >
                                <span className="text-indigo-400">🔗</span> Fetch from URL
                            </button>
                        )}
                    </div>
                </div>

                {/* Selective Import Panel */}
                {pendingWikiData && (
                    <div className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 animate-in fade-in slide-in-from-top-4">
                        <div className="flex justify-between items-center mb-6">
                            <div className="space-y-1">
                                <h3 className="text-sm font-black uppercase tracking-widest text-indigo-400">Compare & Import</h3>
                                <p className="text-xs text-slate-500">Choose which fields to update from Wikipedia</p>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPendingWikiData(null)}
                                    className="text-[10px] font-bold text-slate-500 hover:text-slate-300 px-3 py-1.5"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const checkboxes = document.querySelectorAll('input[name="wikiField"]:checked');
                                        const fields = Array.from(checkboxes).map((cb: any) => cb.value);
                                        handleApplyWikiData(fields);
                                    }}
                                    className="text-[10px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg transition-all"
                                >
                                    Apply Selected
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { id: 'title', label: 'Title', current: title, new: pendingWikiData.title },
                                { id: 'description', label: 'Description', current: description, new: pendingWikiData.extract, truncate: true },
                                { id: 'releaseYear', label: 'Release Year', current: releaseYear, new: pendingWikiData.infobox?.releaseYear?.toString() },
                                { id: 'startDate', label: 'Start Date', current: startDate, new: pendingWikiData.infobox?.startDate },
                                { id: 'endDate', label: 'End Date', current: endDate, new: pendingWikiData.infobox?.endDate },
                                { id: 'broadcastDay', label: 'Broadcast Day', current: broadcastDay, new: pendingWikiData.infobox?.broadcastDay },
                                { id: 'broadcastTime', label: 'Broadcast Time', current: broadcastTime, new: pendingWikiData.infobox?.broadcastTime },
                                { id: 'mediumId', label: 'Medium', current: mediums.find(m => m.id === mediumId)?.name, new: pendingWikiData.infobox?.medium },
                                { id: 'styleId', label: 'Style', current: styles.find(s => s.id === styleId)?.name, new: pendingWikiData.infobox?.style },
                                { id: 'providerId', label: 'Provider', current: providers.find(p => p.id === providerId)?.name, new: pendingWikiData.infobox?.provider },
                                { id: 'wikipediaUrl', label: 'Wikipedia URL', current: wikipediaUrl, new: pendingWikiData.wikipediaUrl },
                            ].filter(f => f.new && f.new !== f.current).map(field => (
                                <label key={field.id} className="group cursor-pointer">
                                    <div className={`p-4 rounded-xl border transition-all ${'bg-slate-950/50 border-slate-800 hover:border-indigo-500/50'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{field.label}</span>
                                                {field.id === 'providerId' && field.new && !providers.find(p => p.name.includes(field.new!) || field.new!.includes(p.name)) && (
                                                    <span className="px-1 py-0.5 rounded text-[8px] bg-amber-500/10 text-amber-500 border border-amber-500/20 font-bold leading-none">NEW</span>
                                                )}
                                            </div>
                                            <input type="checkbox" name="wikiField" value={field.id} defaultChecked className="accent-indigo-500" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4 text-xs">
                                            <div className="space-y-1">
                                                <span className="text-[8px] uppercase text-slate-600">Current</span>
                                                <p className="text-slate-400 line-clamp-2">{field.current || '(Empty)'}</p>
                                            </div>
                                            <div className="space-y-1">
                                                <span className="text-[8px] uppercase text-indigo-600">Wikipedia</span>
                                                <p className="text-indigo-200 line-clamp-2 font-medium">{field.new}</p>
                                            </div>
                                        </div>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2 md:col-span-2">
                        <label htmlFor="work-title" className="text-xs font-bold uppercase tracking-widest text-slate-500">Work Title</label>
                        <input
                            id="work-title"
                            name="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label htmlFor="description" className="text-xs font-bold uppercase tracking-widest text-slate-500">Description</label>
                        <textarea
                            id="description"
                            name="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="mediumId" className="text-xs font-bold uppercase tracking-widest text-slate-500">Medium</label>
                        <select
                            id="mediumId"
                            name="mediumId"
                            value={mediumId}
                            onChange={(e) => setMediumId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        >
                            <option value="">Select Medium...</option>
                            {mediums.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="styleId" className="text-xs font-bold uppercase tracking-widest text-slate-500">Style</label>
                        <select
                            id="styleId"
                            name="styleId"
                            value={styleId}
                            onChange={(e) => setStyleId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        >
                            <option value="">Select Style...</option>
                            {styles.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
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
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="providerId" className="text-xs font-bold uppercase tracking-widest text-slate-500">Provider / Distributor</label>
                        <select
                            id="providerId"
                            name="providerId"
                            value={providerId}
                            onChange={(e) => setProviderId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        >
                            <option value="">Select Provider...</option>
                            {providers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label htmlFor="wikipedia-url" className="text-xs font-bold uppercase tracking-widest text-slate-500">Wikipedia URL</label>
                        <input
                            id="wikipedia-url"
                            name="wikipediaUrl"
                            type="url"
                            value={wikipediaUrl}
                            onChange={(e) => setWikipediaUrl(e.target.value)}
                            placeholder="https://ja.wikipedia.org/wiki/..."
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
                            value={rating}
                            onChange={(e) => setRating(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-slate-200"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Broadcasting Dates</label>
                        <div className="flex gap-2">
                            <input
                                name="startDate"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm text-slate-200"
                            />
                            <span className="self-center text-slate-600">~</span>
                            <input
                                name="endDate"
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm text-slate-200"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Broadcast Schedule</label>
                        <div className="flex gap-2">
                            <select
                                name="broadcastDay"
                                value={broadcastDay}
                                onChange={(e) => setBroadcastDay(e.target.value)}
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
                                value={broadcastTime}
                                onChange={(e) => setBroadcastTime(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 focus:border-indigo-500 transition-all outline-none text-sm text-slate-200"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <h2 className="text-xl font-bold text-slate-200 border-b border-slate-800 pb-4">Genres & Extracted Personnel</h2>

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

                {/* Extracted from Wikipedia Section for Editing */}
                {(extractedDirectors.length > 0 || extractedCast.length > 0) && (
                    <div className="space-y-4 p-6 rounded-2xl bg-gradient-to-br from-cyan-500/5 to-indigo-500/5 border border-cyan-500/20 animate-in fade-in slide-in-from-bottom-4">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
                            <h3 className="text-sm font-bold uppercase tracking-widest text-cyan-300">Wikipedia Extractions (New)</h3>
                        </div>

                        {extractedDirectors.length > 0 && (
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Register as Directors</label>
                                <div className="flex flex-wrap gap-2">
                                    {extractedDirectors.map(director => (
                                        <label
                                            key={director}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-all select-none ${selectedDirectors.has(director)
                                                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200 shadow-lg shadow-cyan-500/10'
                                                : 'bg-slate-950/50 border-slate-800 text-slate-500 hover:border-cyan-500/30'
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedDirectors.has(director)}
                                                onChange={() => toggleDirector(director)}
                                                className="accent-cyan-500"
                                            />
                                            <span className="text-sm font-medium">{director}</span>
                                        </label>
                                    ))}
                                </div>
                                {Array.from(selectedDirectors).map(director => (
                                    <input key={director} type="hidden" name="newDirectors" value={director} />
                                ))}
                            </div>
                        )}

                        {extractedCast.length > 0 && (
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Register as Cast</label>
                                <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-1">
                                    {extractedCast.map(actor => (
                                        <label
                                            key={actor}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-all select-none ${selectedCastNames.has(actor)
                                                ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-200 shadow-lg shadow-indigo-500/10'
                                                : 'bg-slate-950/50 border-slate-800 text-slate-500 hover:border-indigo-500/30'
                                                }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedCastNames.has(actor)}
                                                onChange={() => toggleExtractedCast(actor)}
                                                className="accent-indigo-500"
                                            />
                                            <span className="text-sm font-medium">{actor}</span>
                                        </label>
                                    ))}
                                </div>
                                {Array.from(selectedCastNames).map(actor => (
                                    <input key={actor} type="hidden" name="newCast" value={actor} />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </section>

            <section className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 shadow-2xl space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <h2 className="text-xl font-bold text-slate-200">Work Credits (Personnel)</h2>
                    <button
                        type="button"
                        onClick={addCredit}
                        className="text-xs font-bold bg-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-500 text-white transition-colors"
                    >
                        + Add Credit
                    </button>
                </div>

                <div className="space-y-3">
                    {selectedCredits.map((credit, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-4 bg-slate-950/50 rounded-2xl border border-slate-800 group hover:border-indigo-500/30 transition-all">
                            <div className="md:col-span-3">
                                <label className="text-[8px] uppercase font-black text-slate-600 block mb-1">Person</label>
                                <select
                                    value={credit.personId}
                                    onChange={(e) => updateCredit(index, 'personId', e.target.value)}
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs focus:border-indigo-500 outline-none text-slate-300"
                                >
                                    <option value="" disabled>Select Person...</option>
                                    {persons.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="md:col-span-3">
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
                                <label className="text-[8px] uppercase font-black text-slate-600 block mb-1">Sub Role (Actors)</label>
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
                                    onClick={() => removeCredit(index)}
                                    className="text-red-500 hover:text-red-400 font-bold p-2 hover:bg-red-500/10 rounded-full transition-all"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>
                    ))}

                    {selectedCredits.length === 0 && (
                        <p className="text-center text-slate-500 text-sm py-4 italic">No personnel credits added.</p>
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
