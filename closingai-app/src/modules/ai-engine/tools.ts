import type { SupabaseClient } from "@supabase/supabase-js";
import { tool } from "ai";
import { z } from "zod";

export function buildWorkspaceAITools(
  supabase: SupabaseClient,
  workspaceId: string,
  onHumanHandoff: (reason: string) => void
) {
  return {
    search_products: tool({
      description:
        "Cari produk di katalog resmi toko berdasarkan nama, kategori, atau manfaat. Selalu gunakan ini sebelum merekomendasikan atau menyebutkan harga produk.",
      parameters: z.object({
        query: z.string().min(1).max(100),
      }),
      execute: async ({ query }) => {
        const sanitized = query.replace(/[%_]/g, "");
        const { data, error } = await supabase
          .from("products")
          .select("id, name, sku, category, price_idr, discount_price_idr, stock, benefits, is_active")
          .eq("workspace_id", workspaceId)
          .eq("is_active", true)
          .or(`name.ilike.%${sanitized}%,category.ilike.%${sanitized}%,benefits.ilike.%${sanitized}%`)
          .limit(6);

        if (error) return { error: "Gagal mengambil data katalog." };
        return { products: data ?? [] };
      },
    }),

    check_product_stock_and_price: tool({
      description:
        "Cek harga resmi, harga promo, dan stok terkini dari satu produk beserta variannya.",
      parameters: z.object({
        productId: z.string().uuid(),
      }),
      execute: async ({ productId }) => {
        const { data: product, error } = await supabase
          .from("products")
          .select(
            "id, name, sku, price_idr, discount_price_idr, stock, is_active, usage_instructions, product_variants(id, name, price_idr, discount_price_idr, stock, is_active)"
          )
          .eq("workspace_id", workspaceId)
          .eq("id", productId)
          .maybeSingle();

        if (error || !product) {
          return { found: false, message: "Produk tidak ditemukan di katalog toko." };
        }
        return { found: true, product };
      },
    }),

    get_store_knowledge: tool({
      description:
        "Ambil informasi FAQ toko, kebijakan pengiriman/ongkir, metode pembayaran, jam operasional, atau retur.",
      parameters: z.object({
        category: z
          .enum(["shipping", "payment", "returns", "store", "faq", "promotions", "policies", "all"])
          .default("all"),
      }),
      execute: async ({ category }) => {
        let query = supabase
          .from("knowledge_sources")
          .select("category, title, content")
          .eq("workspace_id", workspaceId)
          .limit(8);

        if (category !== "all") {
          query = query.eq("category", category);
        }

        const { data, error } = await query;
        if (error) return { entries: [] };
        return { entries: data ?? [] };
      },
    }),

    request_human_agent: tool({
      description:
        "Alihkan percakapan ke admin manusia jika customer meminta admin, mengajukan komplain serius, sengketa pembayaran/refund, atau informasi tidak tersedia di database.",
      parameters: z.object({
        reason: z.string().min(3).max(300),
      }),
      execute: async ({ reason }) => {
        onHumanHandoff(reason);
        return { handoffRequested: true, reason };
      },
    }),
  };
}
