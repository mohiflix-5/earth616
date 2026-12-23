import React, { useEffect, useRef } from 'react';
import type { SiteSettings } from '../types/news';

interface AdBannerProps {
  siteSettings: SiteSettings;
}

export const AdBanner: React.FC<AdBannerProps> = ({ siteSettings }) => {
  const adsenseRef = useRef<HTMLDivElement>(null);
  const adsterraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!siteSettings.adsEnabled) return;
    const client = siteSettings.adsenseClientId.trim();
    const slot = siteSettings.adsenseSlotId.trim();
    const host = adsenseRef.current;
    if (!client || !slot || !host) return;

    const scriptUrl = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    if (!document.querySelector(`script[src="${scriptUrl}"]`)) {
      const loader = document.createElement('script');
      loader.async = true;
      loader.crossOrigin = 'anonymous';
      loader.src = scriptUrl;
      document.head.appendChild(loader);
    }

    host.replaceChildren();
    const ad = document.createElement('ins');
    ad.className = 'adsbygoogle';
    ad.style.display = 'block';
    ad.style.minHeight = '90px';
    ad.setAttribute('data-ad-client', client);
    ad.setAttribute('data-ad-slot', slot);
    ad.setAttribute('data-ad-format', 'auto');
    ad.setAttribute('data-full-width-responsive', 'true');
    host.appendChild(ad);

    try {
      const queue = (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle =
        (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle || [];
      queue.push({});
    } catch (error) {
      console.warn('AdSense could not be initialized:', error);
    }
  }, [siteSettings.adsEnabled, siteSettings.adsenseClientId, siteSettings.adsenseSlotId]);

  useEffect(() => {
    const host = adsterraRef.current;
    const code = siteSettings.adsterraScriptCode.trim();
    if (!siteSettings.adsEnabled || !host || !code) return;

    host.replaceChildren();
    const parsed = new DOMParser().parseFromString(code, 'text/html');
    const appendNode = (node: Node, parent: HTMLElement) => {
      if (node instanceof HTMLScriptElement) {
        const script = document.createElement('script');
        Array.from(node.attributes).forEach((attribute) => script.setAttribute(attribute.name, attribute.value));
        script.text = node.textContent || '';
        parent.appendChild(script);
        return;
      }
      parent.appendChild(document.importNode(node, true));
    };

    Array.from(parsed.body.childNodes).forEach((node) => appendNode(node, host));
    return () => host.replaceChildren();
  }, [siteSettings.adsEnabled, siteSettings.adsterraScriptCode]);

  if (!siteSettings.adsEnabled) return null;

  const hasAdsense = Boolean(siteSettings.adsenseClientId.trim() && siteSettings.adsenseSlotId.trim());
  const hasAdsterra = Boolean(siteSettings.adsterraScriptCode.trim());
  const directLink = siteSettings.adsterraDirectLink.trim();

  if (!hasAdsense && !hasAdsterra && !directLink) return null;

  return (
    <aside aria-label="বিজ্ঞাপন" className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-3">
      <div className="text-[10px] tracking-[0.16em] text-[#9CA3AF] text-center mb-1">ADVERTISEMENT</div>
      {hasAdsense && <div ref={adsenseRef} className="w-full min-h-[90px] overflow-hidden" />}
      {hasAdsterra && <div ref={adsterraRef} className="w-full overflow-hidden flex justify-center" />}
      {directLink && (
        <a href={directLink} target="_blank" rel="sponsored noopener noreferrer" className="mt-2 inline-flex items-center justify-center px-4 py-2 border border-[#E5E7EB] text-xs text-[#4B5563] hover:text-[#C81E1E]">
          Sponsored · বিজ্ঞাপন দেখুন
        </a>
      )}
    </aside>
  );
};
