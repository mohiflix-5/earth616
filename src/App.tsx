import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { SEED_ARTICLES } from './data/seedArticles';
import { auth, isAuthorizedAdminUser } from './firebase';
import {
  AppView,
  ARTICLE_CATEGORIES,
  Article,
  ArticleCategory,
  ArticleFormInput,
  AutoNewsItem,
  AutoNewsSettings,
  AutoNewsSourceStatus,
  InfoPageKey,
  SiteSettings,
} from './types/news';
import {
  createArticleRecord,
  deleteArticleRecord,
  getBreakingArticles,
  sortByNewest,
  updateArticleRecord,
} from './utils/articles';
import {
  deleteArticleDoc,
  promoteArticleAsLead,
  saveArticleDoc,
  saveRssFeedsState,
  saveSiteSettingsDoc,
  subscribeArticles,
  subscribeRssFeeds,
  subscribeSiteSettings,
} from './utils/firestoreSync';
import { fetchAllAutoNewsClient, readCachedAutoNews } from './utils/clientRssFetcher';
import {
  AUTO_NEWS_STORAGE_KEY,
  DEFAULT_AUTO_NEWS_SETTINGS,
  mergeAutoNewsSettings,
} from './utils/rss';
import {
  DEFAULT_SITE_SETTINGS,
  mergeSiteSettings,
  SITE_SETTINGS_STORAGE_KEY,
} from './utils/siteSettings';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { CategoryPage } from './components/CategoryPage';
import { ArticleDetail } from './components/ArticleDetail';
import { NewsroomPanel } from './components/NewsroomPanel';
import { AdminLoginScreen } from './components/AdminLoginScreen';
import { SearchModal } from './components/SearchModal';
import { EPaperModal } from './components/EPaperModal';
import { InfoModal } from './components/InfoModal';
import { Footer } from './components/Footer';
import { AdBanner } from './components/AdBanner';

const STORAGE_KEY = 'earth616_articles_v1';

function isAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash.replace(/\/+$/, '');
  return path === '/admin' || hash === '#/admin' || hash === '#admin';
}

function loadInitialArticles(): Article[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_ARTICLES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.id && parsed[0]?.title) {
      return parsed as Article[];
    }
    return SEED_ARTICLES;
  } catch {
    return SEED_ARTICLES;
  }
}

function loadInitialSiteSettings(): SiteSettings {
  try {
    const raw = window.localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SITE_SETTINGS };
    const parsed = JSON.parse(raw);
    return mergeSiteSettings(parsed);
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

function loadInitialAutoNewsSettings(): AutoNewsSettings {
  try {
    const raw = window.localStorage.getItem(AUTO_NEWS_STORAGE_KEY);
    if (!raw) {
      return {
        enabled: DEFAULT_AUTO_NEWS_SETTINGS.enabled,
        enabledSources: { ...DEFAULT_AUTO_NEWS_SETTINGS.enabledSources },
      };
    }
    const parsed = JSON.parse(raw);
    return mergeAutoNewsSettings(parsed);
  } catch {
    return {
      enabled: DEFAULT_AUTO_NEWS_SETTINGS.enabled,
      enabledSources: { ...DEFAULT_AUTO_NEWS_SETTINGS.enabledSources },
    };
  }
}

export default function App() {
  const [articles, setArticles] = useState<Article[]>(() => loadInitialArticles());
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(() =>
    loadInitialSiteSettings()
  );
  const [autoNewsSettings, setAutoNewsSettings] = useState<AutoNewsSettings>(() =>
    loadInitialAutoNewsSettings()
  );
  const [autoNewsItems, setAutoNewsItems] = useState<AutoNewsItem[]>(
    () => readCachedAutoNews(false)?.items ?? []
  );
  const [autoNewsSources, setAutoNewsSources] = useState<AutoNewsSourceStatus[]>(
    () => readCachedAutoNews(false)?.sources ?? []
  );
  const [autoNewsFetchedAt, setAutoNewsFetchedAt] = useState<string | null>(
    () => readCachedAutoNews(false)?.fetchedAt ?? null
  );
  const [autoNewsLoading, setAutoNewsLoading] = useState(false);
  const [autoNewsError, setAutoNewsError] = useState<string | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const isAdmin = isAuthorizedAdminUser(authUser);

  const [view, setView] = useState<AppView>(() =>
    isAdminRoute() ? { type: 'admin-login' } : { type: 'home' }
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [ePaperOpen, setEPaperOpen] = useState(false);
  const [infoPage, setInfoPage] = useState<InfoPageKey | null>(null);

  // Firebase Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && !isAuthorizedAdminUser(user)) {
        void signOut(auth);
        setAuthUser(null);
      } else {
        setAuthUser(user);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Automatically open Newsroom once authorized admin logs in on /admin route
  useEffect(() => {
    if (!authReady) return;
    if (isAdmin && view.type === 'admin-login') {
      setView({ type: 'newsroom' });
    } else if (!isAdmin && view.type === 'newsroom') {
      setView({ type: 'admin-login' });
    }
  }, [authReady, isAdmin, view.type]);

  // Keep internal pages in browser history so the phone Back button
  // returns to the previous page inside this site instead of leaving the site.
  useEffect(() => {
    const getViewFromLocation = (): AppView => {
      if (isAdminRoute()) {
        return isAuthorizedAdminUser(auth.currentUser)
          ? { type: 'newsroom' }
          : { type: 'admin-login' };
      }

      const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
      if (pathname.startsWith('/news/')) {
        try {
          return { type: 'article', articleId: decodeURIComponent(pathname.slice('/news/'.length)) };
        } catch {
          return { type: 'home' };
        }
      }
      if (pathname.startsWith('/category/')) {
        try {
          const category = decodeURIComponent(pathname.slice('/category/'.length));
          if (ARTICLE_CATEGORIES.includes(category as ArticleCategory)) {
            return { type: 'category', category: category as ArticleCategory };
          }
        } catch {
          return { type: 'home' };
        }
      }

      const historyView = window.history.state?.earth616View as AppView | undefined;
      if (historyView?.type) return historyView;

      const hashId = window.location.hash.replace('#', '').trim();
      if (hashId && articles.some((article) => article.id === hashId)) {
        return { type: 'article', articleId: hashId };
      }
      return { type: 'home' };
    };

    const initialView = getViewFromLocation();
    window.history.replaceState(
      { ...window.history.state, earth616View: initialView },
      '',
      window.location.href
    );
    setView(initialView);

    const syncFromLocation = () => {
      const nextView = getViewFromLocation();
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Real-time Firestore listener: articles
  useEffect(() => {
    const unsubscribe = subscribeArticles(
      (remoteArticles) => {
        if (remoteArticles.length > 0) {
          setArticles(remoteArticles);
        }
      },
      () => {
        // Keep cached/seed articles visible if Firestore rules aren't yet published or offline
      }
    );
    return unsubscribe;
  }, []);

  // Real-time Firestore listener: settings/site
  useEffect(() => {
    const unsubscribe = subscribeSiteSettings(
      (remote) => {
        setSiteSettings(remote.siteSettings);
        setAutoNewsSettings(remote.autoNewsSettings);
      },
      () => {
        // Keep local settings visible if Firestore document isn't accessible yet
      }
    );
    return unsubscribe;
  }, []);

  // Real-time Firestore listener: rss_feeds
  useEffect(() => {
    const unsubscribe = subscribeRssFeeds(
      (enabledMap) => {
        setAutoNewsSettings((prev) => ({
          ...prev,
          enabledSources: {
            ...prev.enabledSources,
            ...enabledMap,
          },
        }));
      },
      () => {
        // Keep local RSS channel selections if collection isn't accessible yet
      }
    );
    return unsubscribe;
  }, []);

  // Persist local cache mirror for fast initial paint & offline continuity
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [articles]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SITE_SETTINGS_STORAGE_KEY,
        JSON.stringify(siteSettings)
      );
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [siteSettings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        AUTO_NEWS_STORAGE_KEY,
        JSON.stringify(autoNewsSettings)
      );
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [autoNewsSettings]);

  const fetchAutoNews = useCallback(async (forceRefresh = false) => {
    setAutoNewsLoading(true);
    setAutoNewsError(null);
    try {
      const payload = await fetchAllAutoNewsClient(forceRefresh);
      setAutoNewsItems(payload.items);
      setAutoNewsSources(payload.sources);
      setAutoNewsFetchedAt(payload.fetchedAt);
    } catch {
      const stale = readCachedAutoNews(true);
      if (stale && stale.items.length > 0) {
        setAutoNewsItems((prev) => (prev.length > 0 ? prev : stale.items));
        setAutoNewsSources((prev) => (prev.length > 0 ? prev : stale.sources));
        setAutoNewsFetchedAt((prev) => prev ?? stale.fetchedAt);
      } else {
        setAutoNewsError('এই মুহূর্তে অন্যান্য চ্যানেলের ফিড থেকে সংবাদ সংগ্রহ করা যায়নি। কিছুক্ষণ পর আবার চেষ্টা করুন।');
      }
    } finally {
      setAutoNewsLoading(false);
    }
  }, []);

  // Only fetch auto news automatically when the Master Toggle is ON
  useEffect(() => {
    if (
      autoNewsSettings.enabled &&
      autoNewsItems.length === 0 &&
      !autoNewsFetchedAt &&
      !autoNewsError &&
      !autoNewsLoading
    ) {
      void fetchAutoNews(false);
    }
  }, [
    autoNewsSettings.enabled,
    autoNewsItems.length,
    autoNewsFetchedAt,
    autoNewsError,
    autoNewsLoading,
    fetchAutoNews,
  ]);

  const breakingArticles = useMemo(() => getBreakingArticles(articles), [articles]);

  const activeArticle = useMemo(() => {
    if (view.type !== 'article') return undefined;
    return articles.find((a) => a.id === view.articleId);
  }, [articles, view]);

  // Keep page metadata and structured data aligned with the visible public route.
  useEffect(() => {
    const isAdminPage = view.type === 'admin-login' || view.type === 'newsroom';
    const article = view.type === 'article' ? activeArticle : undefined;
    const title = article
      ? `${article.title} | Earth616`
      : view.type === 'category'
        ? `Earth616 | ${view.category} সংবাদ`
        : 'Earth616 | বাংলাদেশের সর্বশেষ সংবাদ';
    const description = article?.summary
      ?? (view.type === 'category'
        ? `${view.category} বিভাগের সর্বশেষ সংবাদ, বিশ্লেষণ ও আপডেট পড়ুন Earth616-এ।`
        : 'বাংলাদেশের জাতীয়, রাজনীতি, অর্থনীতি, আন্তর্জাতিক, খেলা, বিনোদন ও প্রযুক্তির সর্বশেষ বাংলা সংবাদ।');
    const canonicalPath = article
      ? `/news/${encodeURIComponent(article.id)}`
      : view.type === 'category'
        ? `/category/${encodeURIComponent(view.category)}`
        : '/';
    const canonicalUrl = `${window.location.origin}${canonicalPath}`;
    const imageUrl = article?.imageUrl
      ? new URL(article.imageUrl, window.location.origin).toString()
      : 'https://earth616news.web.app/earth616-og.png';

    document.title = title;
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, content: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.content = content;
    };
    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[name="robots"]', 'name', 'robots', isAdminPage ? 'noindex,nofollow' : 'index,follow,max-image-preview:large');
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', article ? 'article' : 'website');
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', imageUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    document.getElementById('earth616-jsonld')?.remove();
    if (!isAdminPage) {
      const structuredData = article
        ? {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: article.title,
            description: article.summary,
            image: [imageUrl],
            datePublished: article.publishedAt,
            articleSection: article.category,
            author: {
              '@type': 'Person',
              name: article.reporter,
              ...(article.reporterTitle ? { jobTitle: article.reporterTitle } : {}),
            },
            publisher: { '@type': 'Organization', name: 'Earth616' },
            mainEntityOfPage: canonicalUrl,
          }
        : {
            '@context': 'https://schema.org',
            '@type': view.type === 'category' ? 'CollectionPage' : 'NewsMediaOrganization',
            name: title,
            url: canonicalUrl,
            description,
            inLanguage: 'bn-BD',
          };
      const script = document.createElement('script');
      script.id = 'earth616-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }
  }, [view, activeArticle]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAdminUrlIfNeeded = () => {
    if (isAdminRoute()) {
      window.history.replaceState(null, '', '/');
    }
  };

  const handleGoHome = () => {
    const nextView: AppView = { type: 'home' };
    setView(nextView);
    clearAdminUrlIfNeeded();
    const nextUrl = '/';
    window.history.pushState(
      { ...window.history.state, earth616View: nextView },
      '',
      nextUrl
    );
    scrollToTop();
  };

  const handleSelectCategory = (category: ArticleCategory) => {
    const nextView: AppView = { type: 'category', category };
    setView(nextView);
    clearAdminUrlIfNeeded();
    window.history.pushState(
      { ...window.history.state, earth616View: nextView },
      '',
      `/category/${encodeURIComponent(category)}`
    );
    scrollToTop();
  };

  const handleOpenArticle = (articleId: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === articleId ? { ...a, views: a.views + 1 } : a))
    );
    const nextView: AppView = { type: 'article', articleId };
    setView(nextView);
    window.history.pushState(
      { ...window.history.state, earth616View: nextView },
      '',
      `/news/${encodeURIComponent(articleId)}`
    );
    scrollToTop();
  };

  const handleOpenAdminLogin = () => {
    setView({ type: 'admin-login' });
    window.history.replaceState(null, '', '#/admin');
    scrollToTop();
  };

  const handleOpenNewsroom = (editingId?: string) => {
    if (!isAdmin) {
      handleOpenAdminLogin();
      return;
    }
    setSyncNotice(null);
    setView({ type: 'newsroom', editingId });
    scrollToTop();
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } finally {
      setAuthUser(null);
      setSyncNotice(null);
      setView({ type: 'home' });
      clearAdminUrlIfNeeded();
      if (window.location.hash === '#/admin' || window.location.hash === '#admin') {
        window.history.replaceState(null, '', '/');
      }
      scrollToTop();
    }
  };

  const reportSyncIssue = () => {
    setSyncNotice('ক্লাউডে সংরক্ষণ করা যায়নি। Firebase কনসোলে Auth ও Firestore রুলস যাচাই করুন।');
  };

  const handleCreateArticle = async (input: ArticleFormInput) => {
    if (!isAdmin) throw new Error('অনুমোদিত অ্যাডমিন অ্যাকাউন্ট প্রয়োজন।');
    const nextList = createArticleRecord(articles, input);
    const created = nextList[0];
    setArticles(nextList);
    setSyncNotice(null);
    try {
      await saveArticleDoc(created, nextList);
    } catch (error) {
      setArticles(articles);
      reportSyncIssue();
      throw error;
    }
  };

  const handleUpdateArticle = async (articleId: string, input: ArticleFormInput) => {
    if (!isAdmin) throw new Error('অনুমোদিত অ্যাডমিন অ্যাকাউন্ট প্রয়োজন।');
    const nextList = updateArticleRecord(articles, articleId, input);
    const updated = nextList.find((a) => a.id === articleId);
    if (!updated) throw new Error('সংবাদটি তালিকায় পাওয়া যায়নি।');

    setArticles(nextList);
    setSyncNotice(null);
    try {
      await saveArticleDoc(updated, nextList);
    } catch (error) {
      setArticles(articles);
      reportSyncIssue();
      throw error;
    }
  };

  const handleDeleteArticle = async (articleId: string) => {
    if (!isAdmin) return;
    const nextList = deleteArticleRecord(articles, articleId);
    const previousLeadId = articles.find((a) => a.isLead)?.id;
    const nextLeadId = nextList.length > 0 ? sortByNewest(nextList).find((a) => a.isLead)?.id : undefined;
    setArticles(nextList);
    setSyncNotice(null);
    if (view.type === 'article' && view.articleId === articleId) {
      handleGoHome();
    }
    try {
      await deleteArticleDoc(articleId);
      if (nextLeadId && nextLeadId !== previousLeadId) {
        await promoteArticleAsLead(nextLeadId);
      }
    } catch {
      reportSyncIssue();
    }
  };

  const handleSaveSiteSettings = async (nextSettings: SiteSettings) => {
    if (!isAdmin) return;
    setSiteSettings(nextSettings);
    setSyncNotice(null);
    try {
      await saveSiteSettingsDoc(nextSettings, autoNewsSettings);
    } catch {
      reportSyncIssue();
    }
  };

  const handleChangeAutoNewsSettings = (nextSettings: AutoNewsSettings) => {
    if (!isAdmin) return;
    setAutoNewsSettings(nextSettings);
    setSyncNotice(null);
    void saveSiteSettingsDoc(siteSettings, nextSettings).catch(reportSyncIssue);
    void saveRssFeedsState(nextSettings.enabledSources).catch(() => {
      // Non-blocking secondary feed doc sync
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111827] overflow-x-clip">
      <Header
        view={view}
        breakingArticles={breakingArticles}
        siteSettings={siteSettings}
        isAdmin={isAdmin}
        onGoHome={handleGoHome}
        onSelectCategory={handleSelectCategory}
        onOpenArticle={handleOpenArticle}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenEPaper={() => setEPaperOpen(true)}
        onOpenNewsroom={() => handleOpenNewsroom()}
      />

      {view.type !== 'admin-login' && view.type !== 'newsroom' && (
        <AdBanner siteSettings={siteSettings} />
      )}

      <div className="flex-1 flex flex-col">
        {view.type === 'home' && (
          <HomePage
            articles={articles}
            autoNewsSettings={autoNewsSettings}
            autoNewsItems={autoNewsItems}
            autoNewsSources={autoNewsSources}
            autoNewsFetchedAt={autoNewsFetchedAt}
            autoNewsLoading={autoNewsLoading}
            autoNewsError={autoNewsError}
            onRefreshAutoNews={() => void fetchAutoNews(true)}
            onOpenArticle={handleOpenArticle}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {view.type === 'category' && (
          <CategoryPage
            category={view.category}
            articles={articles}
            isAdmin={isAdmin}
            onGoHome={handleGoHome}
            onOpenArticle={handleOpenArticle}
            onOpenNewsroom={() => handleOpenNewsroom()}
          />
        )}

        {view.type === 'article' &&
          (activeArticle ? (
            <ArticleDetail
              article={activeArticle}
              allArticles={articles}
              isAdmin={isAdmin}
              onGoHome={handleGoHome}
              onSelectCategory={handleSelectCategory}
              onOpenArticle={handleOpenArticle}
              onEditArticle={(id) => handleOpenNewsroom(id)}
            />
          ) : (
            <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-4">
              <h1 className="font-editorial text-2xl font-bold text-[#111827]">
                সংবাদটি খুঁজে পাওয়া যায়নি
              </h1>
              <button
                type="button"
                onClick={handleGoHome}
                className="px-5 py-2.5 bg-[#C81E1E] text-white text-sm font-semibold"
              >
                প্রচ্ছদে ফিরে যান
              </button>
            </main>
          ))}

        {view.type === 'admin-login' && !isAdmin && (
          <AdminLoginScreen
            onSuccess={() => {
              setSyncNotice(null);
              setView({ type: 'newsroom' });
              scrollToTop();
            }}
            onGoHome={handleGoHome}
          />
        )}

        {view.type === 'newsroom' && isAdmin && (
          <NewsroomPanel
            articles={articles}
            siteSettings={siteSettings}
            autoNewsSettings={autoNewsSettings}
            autoNewsItems={autoNewsItems}
            autoNewsSources={autoNewsSources}
            autoNewsFetchedAt={autoNewsFetchedAt}
            autoNewsLoading={autoNewsLoading}
            autoNewsError={autoNewsError}
            initialEditingId={view.editingId}
            adminEmail={authUser?.email ?? undefined}
            syncNotice={syncNotice}
            onGoHome={handleGoHome}
            onLogout={() => void handleLogout()}
            onOpenArticle={handleOpenArticle}
            onCreateArticle={handleCreateArticle}
            onUpdateArticle={handleUpdateArticle}
            onDeleteArticle={handleDeleteArticle}
            onSaveSiteSettings={handleSaveSiteSettings}
            onChangeAutoNewsSettings={handleChangeAutoNewsSettings}
            onRefreshAutoNews={() => void fetchAutoNews(true)}
          />
        )}
      </div>

      <Footer
        siteSettings={siteSettings}
        isAdmin={isAdmin}
        flushTop={view.type === 'admin-login'}
        onGoHome={handleGoHome}
        onOpenEPaper={() => setEPaperOpen(true)}
        onOpenNewsroom={() => handleOpenNewsroom()}
        onOpenAdminLogin={handleOpenAdminLogin}
        onOpenInfo={(page) => setInfoPage(page)}
      />

      <SearchModal
        open={searchOpen}
        articles={articles}
        onClose={() => setSearchOpen(false)}
        onOpenArticle={handleOpenArticle}
      />

      <EPaperModal
        open={ePaperOpen}
        articles={articles}
        onClose={() => setEPaperOpen(false)}
        onOpenArticle={handleOpenArticle}
      />

      <InfoModal
        page={infoPage}
        siteSettings={siteSettings}
        onClose={() => setInfoPage(null)}
      />
    </div>
  );
}
