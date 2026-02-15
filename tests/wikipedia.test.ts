import { describe, it, expect } from 'vitest';
import { parseInfobox, parsePersonWorks } from '../lib/wikipedia';

describe('Wikipedia Logic', () => {
    describe('parseInfobox', () => {
        it('should extract release year correctly', () => {
            const wikitext = '| 放送開始 = 2023年4月1日\n| 放送局 = [[フジテレビ]]';
            const result = parseInfobox(wikitext);
            expect(result.releaseYear).toBe(2023);
        });

        it('should extract provider and its wiki URL', () => {
            const wikitext = '| 放送局 = [[フジテレビジョン|フジテレビ]]';
            const result = parseInfobox(wikitext);
            expect(result.provider).toBe('フジテレビジョン');
            expect(result.providerWikiUrl).toBe('https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%B8%E3%83%86%E3%83%AC%E3%83%93%E3%82%B8%E3%83%A7%E3%83%B3');
        });

        it('should detect Anime medium from infobox type', () => {
            const wikitext = '{{Infobox animanga\n| title = Test Anime\n}}';
            const result = parseInfobox(wikitext);
            expect(result.medium).toBe('Anime');
            expect(result.style).toBe('Anime');
        });

        it('should extract broadcast schedule', () => {
            const wikitext = '| 放送時間 = 日曜日 21:00 - 21:54';
            const result = parseInfobox(wikitext);
            expect(result.broadcastDay).toBe('Sunday');
            expect(result.broadcastTime).toBe('21:00');
        });
    });

    describe('parsePersonWorks', () => {
        it('should extract works from drama section', () => {
            const wikitext = "== テレビドラマ ==\n* [[教場II]]（2021年） - '''主演・風間公親''' 役";
            const works = parsePersonWorks(wikitext);
            expect(works).toHaveLength(1);
            expect(works[0].title).toBe('教場II');
            expect(works[0].year).toBe('2021');
            expect(works[0].isLead).toBe(true);
            expect(works[0].role).toBe('風間公親');
        });

        it('should identify movie section', () => {
            const wikitext = '== 映画 ==\n* [[検察側の罪人]]（2018年）';
            const works = parsePersonWorks(wikitext);
            expect(works[0].section).toBe('Movie');
        });
    });
});
