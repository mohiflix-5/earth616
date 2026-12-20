import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isAuthorizedAdminEmailPure,
  mapArticleToFirestoreDoc,
  mapFirestoreDocToArticle,
  mapFirestoreSettingsToState,
  mapStateToFirestoreSettings,
} from './firestoreModel.ts';
import { DEFAULT_SITE_SETTINGS } from './siteSettings.ts';
import { DEFAULT_AUTO_NEWS_SETTINGS } from './rss.ts';

test('isAuthorizedAdminEmailPure allows only mohistudio95@gmail.com', () => {
  assert.equal(isAuthorizedAdminEmailPure('mohistudio95@gmail.com'), true);
  assert.equal(isAuthorizedAdminEmailPure('  MOHISTUDIO95@gmail.com  '), true);
  assert.equal(isAuthorizedAdminEmailPure('other@gmail.com'), false);
  assert.equal(isAuthorizedAdminEmailPure(''), false);
  assert.equal(isAuthorizedAdminEmailPure(null), false);
});

test('mapArticleToFirestoreDoc and mapFirestoreDocToArticle round-trip cleanly', () => {
  const article = {
    id: 'art-1',
    title: 'ঢাকায় নতুন প্রযুক্তি পার্ক উদ্বোধন',
    category: 'প্রযুক্তি' as const,
    summary: 'তরুণ উদ্যোক্তাদের জন্য নতুন সুযোগ তৈরি হচ্ছে।',
    content: ['প্রথম অনুচ্ছেদ।', 'দ্বিতীয় অনুচ্ছেদ।'],
    imageUrl: 'https://example.com/photo.jpg',
    imageCaption: 'ছবি: Earth616',
    reporter: 'নিজস্ব প্রতিবেদক',
    location: 'ঢাকা',
    publishedAt: '2026-12-20T08:00:00.000Z',
    publishedLabel: '২০ ডিসেম্বর ২০২৬, ০৮:০০',
    readTimeMinutes: 2,
    views: 42,
    isBreaking: true,
    isLead: true,
    editorialTheme: 'navy' as const,
  };

  const doc = mapArticleToFirestoreDoc(article);
  assert.equal(doc.caption, 'ছবি: Earth616');
  assert.equal(doc.createdAt, '2026-12-20T08:00:00.000Z');
  assert.equal(doc.isLead, true);

  const restored = mapFirestoreDocToArticle('art-1', doc as unknown as Record<string, unknown>);
  assert.ok(restored);
  assert.equal(restored.id, 'art-1');
  assert.equal(restored.title, article.title);
  assert.equal(restored.imageCaption, 'ছবি: Earth616');
  assert.equal(restored.category, 'প্রযুক্তি');
  assert.deepEqual(restored.content, ['প্রথম অনুচ্ছেদ।', 'দ্বিতীয় অনুচ্ছেদ।']);
  assert.equal(restored.isBreaking, true);
  assert.equal(restored.isLead, true);
});

test('mapFirestoreDocToArticle returns null without a title', () => {
  assert.equal(mapFirestoreDocToArticle('bad-1', { summary: 'only summary' }), null);
});

test('mapStateToFirestoreSettings and mapFirestoreSettingsToState preserve fields', () => {
  const site = {
    ...DEFAULT_SITE_SETTINGS,
    editorPublisher: 'মাহমুদ হাসান',
    phone: '+৮৮০ ১৭০০০০০০০০',
    facebookUrl: 'https://facebook.com/earth616news',
  };
  const autoNews = {
    enabled: false,
    enabledSources: {
      ...DEFAULT_AUTO_NEWS_SETTINGS.enabledSources,
      dhakapost: false,
    },
  };

  const doc = mapStateToFirestoreSettings(site, autoNews);
  assert.equal(doc.editor, 'মাহমুদ হাসান');
  assert.equal(doc.fb, 'https://facebook.com/earth616news');
  assert.equal(doc.autoNewsEnabled, false);
  assert.equal(doc.enabledSources.dhakapost, false);

  const restored = mapFirestoreSettingsToState(doc as unknown as Record<string, unknown>);
  assert.equal(restored.siteSettings.editorPublisher, 'মাহমুদ হাসান');
  assert.equal(restored.siteSettings.facebookUrl, 'https://facebook.com/earth616news');
  assert.equal(restored.autoNewsSettings.enabled, false);
  assert.equal(restored.autoNewsSettings.enabledSources.dhakapost, false);
});
