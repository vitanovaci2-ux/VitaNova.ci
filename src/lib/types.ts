export type Product = {
  id: string; name: string; slug: string; description: string | null;
  price: number; compare_at_price: number | null; image_url: string | null;
  stock: number; category_id: string | null; is_active: boolean;
};
