export type Product = {
  id: string; name: string; slug: string; description: string | null;
  price: number; compare_at_price: number | null; image_url: string | null;
  stock: number; category_id: string | null; is_active: boolean;
};

export type TicketStatus = "new" | "in_progress" | "resolved";
export type TicketTopic = "commande" | "livraison" | "produit" | "paiement" | "autre";

export type SiteSettings = {
  announcement: string | null;
  announcement_active: boolean;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  opening_hours: string | null;
  facebook_url: string | null;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
  position: number;
  is_published: boolean;
};

export type SupportTicket = {
  id: string;
  reference: string;
  customer_name: string;
  phone: string;
  email: string | null;
  order_reference: string | null;
  topic: TicketTopic;
  message: string;
  status: TicketStatus;
  admin_reply: string | null;
  replied_at: string | null;
  created_at: string;
};

export type TrackedTicket = Pick<
  SupportTicket,
  "reference" | "topic" | "message" | "status" | "admin_reply" | "replied_at" | "created_at"
>;
