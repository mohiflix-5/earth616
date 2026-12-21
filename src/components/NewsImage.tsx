import React, { useState } from 'react';
import { Play } from 'lucide-react';
import { Article } from '../types/news';
import { BrandLogo } from './BrandLogo';

interface NewsImageProps {
  article: Pick<Article, 'imageUrl' | 'title' | 'category' | 'editorialTheme'>;
  aspectClass?: string;
  className?: string;
  compact?: boolean;
  priority?: boolean;
  hideTitleOverlay?: boolean;
}

export const NewsImage: React.FC<NewsImageProps> = ({
  article,
  aspectClass = 'aspect-[16/10]',
  className = '',
  compact = false,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const showFallback = !article.imageUrl.trim() || failed;

  if (showFallback) {
    return (
      <div
        className={`relative overflow-hidden ${aspectClass} bg-[#111827] flex items-center justify-center ${
          compact ? 'p-2' : 'p-6'
        } ${className}`}
      >
        <BrandLogo
          variant="dark"
          size={compact ? 'xs' : 'md'}
          className={compact ? 'p-0.5 max-w-[85%]' : 'max-w-[70%]'}
        />
        {article.category === 'ভিডিও' && (
          <div
            className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-[#C81E1E] text-white flex items-center justify-center shadow-md"
            aria-hidden="true"
          >
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F3F4F6] ${aspectClass} ${className}`}>
      <img
        src={article.imageUrl}
        alt={article.title}
        loading={priority ? 'eager' : 'lazy'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.01]"
      />
      {article.category === 'ভিডিও' && (
        <div
          className="absolute inset-0 bg-black/25 flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="w-11 h-11 rounded-full bg-[#C81E1E] text-white flex items-center justify-center shadow-md">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </span>
        </div>
      )}
    </div>
  );
};
