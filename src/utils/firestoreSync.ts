import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  Article,
  AutoNewsSettings,
  AutoNewsSourceId,
  SiteSettings,
} from '../types/news';
import {
  FirestoreRssFeedDoc,
  mapArticleToFirestoreDoc,
  mapFirestoreDocToArticle,
  mapFirestoreSettingsToState,
  mapStateToFirestoreSettings,
} from './firestoreModel';

const ARTICLES_COLLECTION = 'articles';
const SETTINGS_COLLECTION = 'settings';
const SITE_SETTINGS_DOC = 'site';
const RSS_FEEDS_COLLECTION = 'rss_feeds';

export const DEFAULT_RSS_FEED_DOCS: Record<AutoNewsSourceId, FirestoreRssFeedDoc> = {
  bbc: {
    name: 'BBC বাংলা',
    url: 'https://feeds.bbci.co.uk/bengali/rss.xml',
    category: 'আন্তর্জাতিক',
    isActive: true,
  },
  prothomalo: {
    name: 'প্রথম আলো',
    url: 'https://www.prothomalo.com/feed/',
    category: 'জাতীয়',
    isActive: true,
  },
  dhakapost: {
    name: 'ঢাকা পোস্ট',
    url: 'https://www.dhakapost.com/rss/rss.xml',
    category: 'জাতীয়',
    isActive: true,
  },
  jagonews: {
    name: 'জাগো নিউজ২৪',
    url: 'https://www.jagonews24.com/rss/rss.xml',
    category: 'জাতীয়',
    isActive: true,
  },
};

export function subscribeArticles(
  onData: (articles: Article[]) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(
    collection(db, ARTICLES_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const mapped: Article[] = [];
      snapshot.forEach((snap) => {
        const parsed = mapFirestoreDocToArticle(snap.id, snap.data() as Record<string, unknown>);
        if (parsed) mapped.push(parsed);
      });
      onData(mapped);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeSiteSettings(
  onData: (payload: { siteSettings: SiteSettings; autoNewsSettings: AutoNewsSettings }) => void,
  onError?: (error: Error) => void
): () => void {
  const ref = doc(db, SETTINGS_COLLECTION, SITE_SETTINGS_DOC);
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) return;
      const mapped = mapFirestoreSettingsToState(snap.data() as Record<string, unknown>);
      onData(mapped);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeRssFeeds(
  onData: (enabledSources: Partial<Record<AutoNewsSourceId, boolean>>) => void,
  onError?: (error: Error) => void
): () => void {
  const q = query(collection(db, RSS_FEEDS_COLLECTION), limit(25));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) return;
      const next: Partial<Record<AutoNewsSourceId, boolean>> = {};
      snapshot.forEach((snap) => {
        const id = snap.id as AutoNewsSourceId;
        if (id in DEFAULT_RSS_FEED_DOCS) {
          const data = snap.data() as Record<string, unknown>;
          if (typeof data.isActive === 'boolean') {
            next[id] = data.isActive;
          }
        }
      });
      if (Object.keys(next).length > 0) {
        onData(next);
      }
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function saveArticleDoc(
  article: Article,
  allNextArticles?: Article[]
): Promise<void> {
  if (article.isLead && allNextArticles && allNextArticles.length > 0) {
    const batch = writeBatch(db);
    batch.set(doc(db, ARTICLES_COLLECTION, article.id), mapArticleToFirestoreDoc(article));
    for (const item of allNextArticles) {
      if (item.id !== article.id && item.isLead === false) {
        batch.set(
          doc(db, ARTICLES_COLLECTION, item.id),
          { isLead: false },
          { merge: true }
        );
      }
    }
    await batch.commit();
    return;
  }

  await setDoc(doc(db, ARTICLES_COLLECTION, article.id), mapArticleToFirestoreDoc(article));
}

export async function deleteArticleDoc(articleId: string): Promise<void> {
  await deleteDoc(doc(db, ARTICLES_COLLECTION, articleId));
}

export async function promoteArticleAsLead(articleId: string): Promise<void> {
  await setDoc(
    doc(db, ARTICLES_COLLECTION, articleId),
    { isLead: true },
    { merge: true }
  );
}

export async function saveSiteSettingsDoc(
  siteSettings: SiteSettings,
  autoNewsSettings: AutoNewsSettings
): Promise<void> {
  await setDoc(
    doc(db, SETTINGS_COLLECTION, SITE_SETTINGS_DOC),
    mapStateToFirestoreSettings(siteSettings, autoNewsSettings),
    { merge: true }
  );
}

export async function saveRssFeedsState(
  enabledSources: Record<AutoNewsSourceId, boolean>
): Promise<void> {
  const batch = writeBatch(db);
  (Object.keys(DEFAULT_RSS_FEED_DOCS) as AutoNewsSourceId[]).forEach((sourceId) => {
    const base = DEFAULT_RSS_FEED_DOCS[sourceId];
    batch.set(
      doc(db, RSS_FEEDS_COLLECTION, sourceId),
      {
        name: base.name,
        url: base.url,
        category: base.category,
        isActive: Boolean(enabledSources[sourceId]),
      },
      { merge: true }
    );
  });
  await batch.commit();
}
