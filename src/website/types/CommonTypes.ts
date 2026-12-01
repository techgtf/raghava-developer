export interface CommonHeading {
  main?: string;
  sub?: string;
  cursive?: string;
}

export interface CompanyContactDetails {
  id: string;
  iconClass: string;
  title: string;
  contactField: string;
  shortDescription: string;
}
export type SeoTags = {
  title?: string;
  bodyData?: string;
  headData?: string;
  keywords?: string;
  description?: string;

  // if other APIs have these
  meta_title?: string;
  meta_keywords?: string;
  meta_description?: string;

  metaTitle?: string;
  metaKeyword?: string;
  metaDescription?: string;
};

export interface CommonFaqs {
  id: string;
  que: string;
  ans: string;
}
