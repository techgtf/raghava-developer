export interface FAQItem {
  id: number;
  number?: string;
  question: string;
  answer: string;
}

export interface FAQData {
  header: {
    mascot: {
      src: string;
      alt?: string;
    };
    title: {
      main: string;
      suffix: string;
    };
    description: string;
  };
  items: FAQItem[];
  media: {
    image1: {
      src: string;
      alt?: string;
    };
    image2: {
      src: string;
      alt?: string;
    };
  };
  loadMore?: {
    label: string;
    icon: string;
  };
}

