import type { Product } from "../../products/types/product";

export type CategoryId = string;

export type Category = {
  id: CategoryId;
  label: string;
};

export type ProductCategoryGroup = {
  category: Category;
  products: Product[];
};

export function groupProductsByCategory(
  products: Product[],
  defaultLabel = "Catálogo",
): ProductCategoryGroup[] {
  if (products.length === 0) return [];
  return [
    {
      category: { id: "todos", label: defaultLabel },
      products,
    },
  ];
}
