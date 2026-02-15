export interface WikipediaSearchResult {
    pageid: number;
    title: string;
    snippet: string;
}

export interface WikipediaInfoboxData {
    releaseYear?: number;
    provider?: string;
    startDate?: string;
    endDate?: string;
    broadcastDay?: string;
    broadcastTime?: string;
    directors?: string[];
    cast?: string[];
    medium?: string;
    style?: string;
    providerWikiUrl?: string;
}

export interface WikipediaPageDetails {
    pageid: number;
    title: string;
    extract: string;
    infobox?: WikipediaInfoboxData;
    wikipediaUrl?: string;
}

const WIKIPEDIA_API_URL = 'https://ja.wikipedia.org/w/api.php';

export async function searchWikipedia(query: string): Promise<WikipediaSearchResult[]> {
    const params = new URLSearchParams({
        action: 'query',
        list: 'search',
        srsearch: query,
        format: 'json',
        origin: '*',
    });

    try {
        const response = await fetch(`${WIKIPEDIA_API_URL}?${params.toString()}`);
        if (!response.ok) {
            throw new Error(`Wikipedia API error: ${response.statusText}`);
        }
        const data = await response.json();
        return data.query?.search || [];
    } catch (error) {
        console.error('Failed to search Wikipedia:', error);
        return [];
    }
}

export function parseInfobox(wikitext: string): WikipediaInfoboxData {
    const infobox: WikipediaInfoboxData = {};

    // Extract release year from various fields
    const yearPatterns = [
        /公開\s*=\s*.*?(\d{4})/,
        /放送開始\s*=\s*.*?(\d{4})/,
        /放送期間\s*=\s*.*?(\d{4})/,
        /公開日\s*=\s*.*?(\d{4})/,
    ];

    for (const pattern of yearPatterns) {
        const match = wikitext.match(pattern);
        if (match) {
            infobox.releaseYear = parseInt(match[1]);
            break;
        }
    }

    // Extract provider/network
    const providerPatterns = [
        /放送局\s*=\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/,
        /放送局\s*=\s*([^\n|]+)/,
        /製作\s*=\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/,
        /配給\s*=\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/,
        /配給\s*=\s*([^\n|]+)/,
    ];

    for (const pattern of providerPatterns) {
        const match = wikitext.match(pattern);
        if (match) {
            infobox.provider = match[1].trim();
            // If the match was from a wikilink (first pattern in array), extract URL
            if (pattern.source.includes('\\[\\[')) {
                infobox.providerWikiUrl = `https://ja.wikipedia.org/wiki/${encodeURIComponent(infobox.provider.replace(/ /g, '_'))}`;
            }
            break;
        }
    }

    // Extract broadcast dates
    const dateRangePattern = /放送期間\s*=\s*(\d{4})年(\d{1,2})月(\d{1,2})日\s*-\s*(\d{4})年(\d{1,2})月(\d{1,2})日/;
    const dateRangeMatch = wikitext.match(dateRangePattern);

    if (dateRangeMatch) {
        const [_, startYear, startMonth, startDay, endYear, endMonth, endDay] = dateRangeMatch;
        infobox.startDate = `${startYear}-${startMonth.padStart(2, '0')}-${startDay.padStart(2, '0')}`;
        infobox.endDate = `${endYear}-${endMonth.padStart(2, '0')}-${endDay.padStart(2, '0')}`;
    } else {
        // Try single date
        const singleDatePattern = /放送開始\s*=\s*(\d{4})年(\d{1,2})月(\d{1,2})日/;
        const singleMatch = wikitext.match(singleDatePattern);
        if (singleMatch) {
            const [_, year, month, day] = singleMatch;
            infobox.startDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
    }

    // Extract broadcast day and time
    const dayPattern = /放送時間\s*=\s*([月火水木金土日])曜日/;
    const dayMatch = wikitext.match(dayPattern);
    if (dayMatch) {
        const dayMap: { [key: string]: string } = {
            '月': 'Monday',
            '火': 'Tuesday',
            '水': 'Wednesday',
            '木': 'Thursday',
            '金': 'Friday',
            '土': 'Saturday',
            '日': 'Sunday',
        };
        infobox.broadcastDay = dayMap[dayMatch[1]];
    }

    const timePattern = /放送時間\s*=\s*.*?(\d{1,2}):(\d{2})/;
    const timeMatch = wikitext.match(timePattern);
    if (timeMatch) {
        const [_, hour, minute] = timeMatch;
        infobox.broadcastTime = `${hour.padStart(2, '0')}:${minute}`;
    }

    // Extract directors
    const directorPatterns = [
        /監督\s*=\s*([^\n]+)/,
        /原作\s*=\s*([^\n]+)/,
    ];

    for (const pattern of directorPatterns) {
        const match = wikitext.match(pattern);
        if (match) {
            const directorText = match[1];
            // Extract names from wikilinks [[Name]] or [[Name|Display]]
            const wikilinks = directorText.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g);
            const directors = Array.from(wikilinks, m => m[1].trim());
            if (directors.length > 0) {
                infobox.directors = directors;
                break;
            }
        }
    }

    // Extract cast
    const castPatterns = [
        /出演者\s*=\s*([^\n]+(?:\n(?!\|)[^\n]+)*)/,
        /声優\s*=\s*([^\n]+(?:\n(?!\|)[^\n]+)*)/,
    ];

    for (const pattern of castPatterns) {
        const match = wikitext.match(pattern);
        if (match) {
            const castText = match[1];
            // Extract names from wikilinks [[Name]] or [[Name|Display]]
            const wikilinks = castText.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g);
            const cast = Array.from(wikilinks, m => m[1].trim())
                .filter(name => !name.includes(':')) // Filter out category links
                .slice(0, 20); // Limit to 20 cast members to avoid overwhelming
            if (cast.length > 0) {
                infobox.cast = cast;
                break;
            }
        }
    }

    // Detect Medium and Style based on Infobox type or keywords
    if (wikitext.includes('Infobox animanga') || wikitext.includes('基礎情報 アニ漫')) {
        infobox.medium = 'Anime';
        infobox.style = 'Anime';
    } else if (wikitext.includes('Infobox 映画')) {
        infobox.medium = 'Movie';
        infobox.style = 'Live Action';
    } else if (wikitext.includes('Infobox テレビ番組')) {
        infobox.medium = 'TV Series';
        infobox.style = 'Live Action';
    }

    if (!infobox.medium) {
        if (wikitext.includes('テレビドラマ')) infobox.medium = 'TV Series';
        else if (wikitext.includes('映画作品')) infobox.medium = 'Movie';
    }

    if (!infobox.style) {
        if (wikitext.includes('アニメ作品')) infobox.style = 'Anime';
        else if (wikitext.includes('実写作品')) infobox.style = 'Live Action';
    }

    return infobox;
}

export interface ExtractedPersonWork {
    title: string;
    year?: string;
    isLead: boolean;
    section: string;
    role?: string;
    wikipediaUrl?: string;
}

export function parsePersonWorks(wikitext: string): ExtractedPersonWork[] {
    const worksMap = new Map<string, ExtractedPersonWork>();
    const lines = wikitext.split('\n');
    let currentSection = 'Other';

    const sectionPatterns = [
        { name: 'TV Drama', patterns: [/テレビドラマ/, /出演作品.*ドラマ/, /テレビ出演/] },
        { name: 'Movie', patterns: [/映画/, /出演作品.*映画/] },
        { name: 'Anime', patterns: [/テレビアニメ/, /劇場アニメ/, /声優/] }
    ];

    const excludeTitles = [/賞/, /ランキング/, /部門/, /ベスト/, /ノミネート/];

    for (const line of lines) {
        // Detect section
        if (line.startsWith('==')) {
            let foundSection = false;
            for (const section of sectionPatterns) {
                if (section.patterns.some(p => p.test(line))) {
                    currentSection = section.name;
                    foundSection = true;
                    break;
                }
            }
            if (!foundSection && line.startsWith('===')) {
                // Keep the current H2 section if H3 doesn't match a new one
            } else if (!foundSection) {
                currentSection = 'Other';
            }
            continue;
        }

        if (currentSection === 'Other') continue; // Only extract from recognized sections

        // Look for list items with wikilinks
        // Pattern: * '''[[Target|Display]]''' or * [[Target]]
        const workMatch = line.match(/^\*\s*(?:''')?\[\[([^\]]+)\]\](?:''')?/);
        if (workMatch) {
            const rawLink = workMatch[1].trim(); // Target|Display
            const [fullTarget, ...displayTextParts] = rawLink.split('|');

            // Normalize target (remove fragments like #テレビドラマ)
            const normalizedTitle = fullTarget.split('#')[0].trim();
            const wikipediaUrl = `https://ja.wikipedia.org/wiki/${encodeURIComponent(normalizedTitle.replace(/ /g, '_'))}`;

            if (normalizedTitle.includes(':')) continue; // Skip categories/files/templates
            if (excludeTitles.some(p => p.test(normalizedTitle))) continue; // Skip awards/rankings

            // Detect year (20XX年)
            const yearMatch = line.match(/(\d{4})年/);
            const year = yearMatch ? yearMatch[1] : undefined;

            // Use the full target (including fragments) for de-duplication
            const linkKey = fullTarget.trim();
            const displayTitle = (displayTextParts[0] || fullTarget).split('#')[0].trim();

            // Detect Lead (主演)
            const isLead = line.includes('主演') || line.includes("'''" + displayTitle + "'''");

            // Extract role (役名役)
            const roleMatch = line.match(/'''([^'()]+)'''\s*役/);
            const role = roleMatch ? roleMatch[1].replace(/^主演・/, '').trim() : undefined;

            // De-duplicate: Keep the one with a year if available, or just skip if already exists
            if (!worksMap.has(linkKey) || (!worksMap.get(linkKey)?.year && year)) {
                worksMap.set(linkKey, {
                    title: displayTitle,
                    year,
                    isLead,
                    section: currentSection,
                    role,
                    wikipediaUrl
                });
            }
        }
    }

    return Array.from(worksMap.values());
}

export async function getWikipediaPersonPage(pageId: number): Promise<{ title: string; works: ExtractedPersonWork[] } | null> {
    try {
        const response = await fetch(`${WIKIPEDIA_API_URL}?${new URLSearchParams({
            action: 'parse',
            pageid: pageId.toString(),
            prop: 'wikitext',
            format: 'json',
            origin: '*',
        }).toString()}`);

        if (!response.ok) throw new Error('Wikipedia API error');
        const data = await response.json();
        const wikitext = data.parse?.wikitext?.['*'] || '';
        const title = data.parse?.title || '';
        const works = parsePersonWorks(wikitext);

        return { title, works };
    } catch (error) {
        console.error('Failed to get Wikipedia person page:', error);
        return null;
    }
}

export async function getWikipediaDetails(identifier: number | string): Promise<WikipediaPageDetails | null> {
    try {
        const isId = typeof identifier === 'number';
        const queryParams: any = {
            action: 'query',
            prop: 'extracts',
            exintro: 'true',
            explaintext: 'true',
            format: 'json',
            origin: '*',
        };
        if (isId) queryParams.pageids = identifier.toString();
        else queryParams.titles = identifier;

        const parseParams: any = {
            action: 'parse',
            prop: 'wikitext',
            format: 'json',
            origin: '*',
        };
        if (isId) parseParams.pageid = identifier.toString();
        else parseParams.page = identifier;

        // Fetch both extract and wikitext in parallel
        const [extractResponse, wikitextResponse] = await Promise.all([
            fetch(`${WIKIPEDIA_API_URL}?${new URLSearchParams(queryParams).toString()}`),
            fetch(`${WIKIPEDIA_API_URL}?${new URLSearchParams(parseParams).toString()}`)
        ]);

        if (!extractResponse.ok || !wikitextResponse.ok) {
            throw new Error('Wikipedia API error');
        }

        const extractData = await extractResponse.json();
        const wikitextData = await wikitextResponse.json();

        const pages = extractData.query?.pages || {};
        const page = isId ? pages[identifier] : Object.values(pages)[0] as any;

        if (!page || page.missing !== undefined) return null;

        const wikitext = wikitextData.parse?.wikitext?.['*'] || '';
        const infobox = parseInfobox(wikitext);

        return {
            pageid: page.pageid,
            title: page.title,
            extract: page.extract || '',
            infobox: Object.keys(infobox).length > 0 ? infobox : undefined,
            wikipediaUrl: `https://ja.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`
        };
    } catch (error) {
        console.error('Failed to get Wikipedia details:', error);
        return null;
    }
}
