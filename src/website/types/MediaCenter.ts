export interface NewsArticle {
  id: string | number;
  title: string;
  date: string;
  description: string | string[];
  image: string;
  alt?: string;
  sourceLogo: string;
  sourceName: string;
  link?: string;
  category?: string;
}

export interface NewsSectionData {
  header?: {
    leftTag?: string;
    rightTag?: string;
    newspaperTitle?: string;
    subtitle?: string;
    edition?: string;
    filterLabel?: string;
    filterOptions?: string[];
  };
  leadStory: NewsArticle;
  articles: NewsArticle[];
  itemsPerPage?: number;
}

export interface SpotlightFormatItem {
  label: string;
  url: string;
}

export interface SpotlightAssetItem {
  id: string | number;
  name?: string;
  logoSrc: string;
  alt?: string;
  formats?: SpotlightFormatItem[];
}

export interface SpotlightData {
  tag?: string;
  heading?: {
    line1?: string;
    line2?: string;
    cursive?: string;
  };
  description?: string;
  elephantImage?: {
    src: string;
    alt?: string;
  };
  brandAssets: SpotlightAssetItem[];
}
