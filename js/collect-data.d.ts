export interface CollectProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  description: string;
  sizes?: (number | string)[];
  colors?: string[];
  colorImages?: string[];
  stock?: boolean;
  reviews?: number;
  gallery?: string[];
  oldPrice?: number;
  category?: string;
  tag?: string;
}

export const products: CollectProduct[];
export const categories: string[];
export const categoryImages: string[];
export const accessories: Array<{id: string; name: string; price: number; image: string}>;
