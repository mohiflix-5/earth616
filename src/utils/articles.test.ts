import test from 'node:test';
import assert from 'node:assert/strict';
import { SEED_ARTICLES } from '../data/seedArticles';
import {
  validateArticleInput,
  searchArticles,
  getArticlesByCategory,
  getRelatedArticles,
  createArticleRecord,
  updateArticleRecord,
  deleteArticleRecord,
  getLeadArticle,
  isSafeImageUrl,
} from './articles';

test('validateArticleInput rejects empty required fields and invalid URLs', () => {
  const res = validateArticleInput({
    title: 'কম',
    category: 'জাতীয়',
    summary: 'সংক্ষিপ্ত',
    contentText: 'ছোট',
    imageUrl: 'javascript:alert(1)',
    imageCaption: '',
    reporter: '',
    location: '',
    isBreaking: false,
    isLead: false,
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.title);
  assert.ok(res.errors.summary);
  assert.ok(res.errors.contentText);
  assert.ok(res.errors.reporter);
  assert.ok(res.errors.imageUrl);
});

test('isSafeImageUrl allows relative paths, https URLs, and safe base64 image data URLs', () => {
  assert.equal(isSafeImageUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isSafeImageUrl('https://example.com/photo.jpg'), true);
  assert.equal(isSafeImageUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isSafeImageUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isSafeImageUrl(''), true);
  assert.equal(isSafeImageUrl('data:text/html;base64,PHNjcmlwdD4='), false);
  assert.equal(isSafeImageUrl('javascript:void(0)'), false);
});

test('searchArticles matches Bengali headline, category, and reporter', () => {
  const byTitle = searchArticles(SEED_ARTICLES, 'মেট্রোরেল');
  assert.ok(byTitle.some((a) => a.id === 'art-metro-expansion-2026'));

  const byCategory = searchArticles(SEED_ARTICLES, 'খেলা');
  assert.ok(byCategory.some((a) => a.category === 'খেলা'));

  const empty = searchArticles(SEED_ARTICLES, 'অস্তিত্বহীনশব্দ১২৩৪৫');
  assert.equal(empty.length, 0);
});

test('getArticlesByCategory filters strictly by category', () => {
  const econ = getArticlesByCategory(SEED_ARTICLES, 'অর্থনীতি');
  assert.equal(econ.length, 2);
  assert.ok(econ.every((a) => a.category === 'অর্থনীতি'));
});

test('getRelatedArticles excludes current article and prioritizes same category', () => {
  const current = SEED_ARTICLES[1]; // অর্থনীতি
  const related = getRelatedArticles(SEED_ARTICLES, current, 4);
  assert.equal(related.length, 4);
  assert.ok(related.every((a) => a.id !== current.id));
  assert.equal(related[0].category, 'অর্থনীতি');
});

test('create, update, and delete article maintain single lead story invariant', () => {
  const created = createArticleRecord(
    SEED_ARTICLES,
    {
      title: 'নতুন গুরুত্বপূর্ণ জাতীয় সংবাদ শিরোনাম',
      category: 'জাতীয়',
      summary: 'এটি একটি নতুন প্রকাশিত সংবাদের বিস্তারিত সারসংক্ষেপ।',
      contentText:
        'প্রথম অনুচ্ছেদে বিস্তারিত তথ্য তুলে ধরা হয়েছে যা পাঠকদের জন্য অত্যন্ত গুরুত্বপূর্ণ।\n\nদ্বিতীয় অনুচ্ছেদে আরও প্রেক্ষাপট ও বিশ্লেষণ যোগ করা হলো।',
      imageUrl: '',
      imageCaption: 'সংরক্ষিত ছবি',
      reporter: 'নিজস্ব প্রতিবেদক',
      location: 'ঢাকা',
      isBreaking: true,
      isLead: true,
    },
    '2026-12-20T10:30:00+06:00'
  );

  assert.equal(created.length, SEED_ARTICLES.length + 1);
  assert.equal(created.filter((a) => a.isLead).length, 1);
  assert.equal(getLeadArticle(created)?.id, created[0].id);

  const edited = updateArticleRecord(created, created[0].id, {
    title: 'সংশোধিত গুরুত্বপূর্ণ জাতীয় সংবাদ শিরোনাম',
    category: 'রাজনীতি',
    summary: 'সংশোধিত সংবাদের সংক্ষিপ্ত সারসংক্ষেপ এখানে যুক্ত করা হলো।',
    contentText: 'সংশোধিত বিস্তারিত প্রতিবেদনটি সম্পূর্ণভাবে হালনাগাদ করা হয়েছে।',
    imageUrl: '',
    imageCaption: 'সংশোধিত ক্যাপশন',
    reporter: 'বিশেষ প্রতিনিধি',
    location: 'চট্টগ্রাম',
    isBreaking: false,
    isLead: true,
  });

  assert.equal(edited[0].title, 'সংশোধিত গুরুত্বপূর্ণ জাতীয় সংবাদ শিরোনাম');
  assert.equal(edited[0].category, 'রাজনীতি');
  assert.equal(edited[0].isBreaking, false);

  const afterDelete = deleteArticleRecord(edited, edited[0].id);
  assert.equal(afterDelete.length, SEED_ARTICLES.length);
  assert.equal(afterDelete.filter((a) => a.isLead).length, 1);
});
