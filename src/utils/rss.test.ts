import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DEFAULT_AUTO_NEWS_SETTINGS,
  filterAutoNewsItems,
  mergeAutoNewsSettings,
  parseRssXml,
  sanitizeExternalHttpUrl,
  sanitizeRssImageUrl,
  stripHtmlTags,
} from './rss.ts';

describe('rss auto-news helpers', () => {
  it('strips HTML tags, scripts, and decodes Bengali entities safely', () => {
    const clean = stripHtmlTags(
      '<![CDATA[<script>alert(1)</script><p>ঢাকায় &amp; চট্টগ্রামে <b>নতুন</b> উদ্যোগ</p>]]>'
    );
    assert.equal(clean, 'ঢাকায় & চট্টগ্রামে নতুন উদ্যোগ');
  });

  it('allows only http/https external URLs and drops blocked hotlink hosts', () => {
    assert.equal(sanitizeExternalHttpUrl('https://www.bbc.com/bengali'), 'https://www.bbc.com/bengali');
    assert.equal(sanitizeExternalHttpUrl('javascript:alert(1)'), '');
    assert.equal(sanitizeExternalHttpUrl('data:text/html,hi'), '');
    assert.equal(
      sanitizeRssImageUrl('https://assets.dhakapost.com/og-image/media/img.jpg'),
      ''
    );
    assert.equal(
      sanitizeRssImageUrl('https://media.prothomalo.com/sample.jpg'),
      'https://media.prothomalo.com/sample.jpg'
    );
  });

  it('parses RSS items with media thumbnail and rejects unsafe links', () => {
    const xml = `
      <rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
        <channel>
          <item>
            <title><![CDATA[পদ্মা সেতুতে যাত্রী চলাচল বেড়েছে]]></title>
            <link>https://www.bbc.co.uk/bengali/articles/test1</link>
            <description><![CDATA[<p>সকালে কুয়াশা কেটে যাওয়ার পর যান চলাচল স্বাভাবিক হয়েছে।</p>]]></description>
            <pubDate>Sun, 20 Dec 2026 07:34:49 +0000</pubDate>
            <media:thumbnail width="240" height="135" url="https://ichef.bbci.co.uk/ace/standard/240/sample.jpg"/>
          </item>
          <item>
            <title>অনিরাপদ লিঙ্ক</title>
            <link>javascript:alert(1)</link>
            <description>বাদ পড়বে</description>
          </item>
        </channel>
      </rss>
    `;
    const items = parseRssXml(xml, 'bbc', 'BBC বাংলা', 5);
    assert.equal(items.length, 1);
    assert.equal(items[0].sourceName, 'BBC বাংলা');
    assert.equal(items[0].title, 'পদ্মা সেতুতে যাত্রী চলাচল বেড়েছে');
    assert.equal(items[0].imageUrl, 'https://ichef.bbci.co.uk/ace/standard/624/sample.jpg');
    assert.equal(items[0].summary, 'সকালে কুয়াশা কেটে যাওয়ার পর যান চলাচল স্বাভাবিক হয়েছে।');
  });

  it('merges partial auto-news settings safely and persists toggle OFF', () => {
    const off = mergeAutoNewsSettings({ enabled: false, enabledSources: { bbc: false } });
    assert.equal(off.enabled, false);
    assert.equal(off.enabledSources.bbc, false);
    assert.equal(off.enabledSources.prothomalo, true);

    const fallback = mergeAutoNewsSettings(null);
    assert.equal(fallback.enabled, DEFAULT_AUTO_NEWS_SETTINGS.enabled);
  });

  it('filters auto news strictly by enabled sources and active channel filter', () => {
    const items = [
      {
        id: '1',
        sourceId: 'bbc' as const,
        sourceName: 'BBC বাংলা',
        title: 'A',
        summary: '',
        link: 'https://bbc.com/1',
        imageUrl: '',
        publishedAt: '2026-12-20T07:00:00Z',
        publishedLabel: '২০ ডিসেম্বর ২০২৬',
      },
      {
        id: '2',
        sourceId: 'prothomalo' as const,
        sourceName: 'প্রথম আলো',
        title: 'B',
        summary: '',
        link: 'https://prothomalo.com/2',
        imageUrl: '',
        publishedAt: '2026-12-20T06:00:00Z',
        publishedLabel: '২০ ডিসেম্বর ২০২৬',
      },
    ];
    const filtered = filterAutoNewsItems(
      items,
      { bbc: false, prothomalo: true, dhakapost: true, jagonews: true },
      'ALL'
    );
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0].sourceId, 'prothomalo');
  });
});
