declare module '*.jsx' {
  const component: any;
  export default component;
}

declare module '*.js' {
  const value: any;
  export default value;
  export const CATEGORIES: any[];
  export const SUBCATEGORIES: any[];
  export const BRANDS: any[];
  export const PRODUCTS: any[];
  export const BANNERS: any[];
  export const COUPONS: any[];
  export const OFFERS: any[];
  export const FLASH_SALE: any;
  export const REVIEWS: any[];
  export const HOMEPAGE_SECTIONS: any;
  export const ORDERS: any[];
  export const USERS: any[];
  export const SETTINGS: any;
  export const ANALYTICS: any;
}
