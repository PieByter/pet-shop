import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  Heart,
  PackageCheck,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";

import { AddToCartForm } from "@/components/product/add-to-cart-form";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { PetVisual } from "@/components/ui/pet-visual";
import { StarRating } from "@/components/ui/star-rating";
import { ADOPTION_STATUS_META, SPECIES_LABEL, getProductEmoji } from "@/lib/constants";
import { getProductBySlug } from "@/lib/data/public";
import { formatDate, formatIDR, initials } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return {
    title: product.name,
    description: product.description?.slice(0, 180) ?? `Beli ${product.name} di Pawnesia.`,
    openGraph: {
      title: product.name,
      description: product.description?.slice(0, 180) ?? undefined,
      images: product.image_url ? [product.image_url] : undefined,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const { product, reviews, related } = await getProductBySlug(slug);
  if (!product) notFound();

  const averageRating =
    reviews.length > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length
      : product.rating;
  const minPrice = product.variants.length
    ? Math.min(...product.variants.map((variant) => variant.price))
    : product.base_price;
  const totalStock = product.variants.reduce((total, variant) => total + variant.stock, 0);

  return (
    <>
      <div className="border-b border-sand-dark/40 bg-sand/25">
        <div className="container-page flex items-center gap-1.5 overflow-x-auto py-3 text-[0.7rem] text-ink-soft/65">
          <Link href="/" className="hover:text-moss">
            Beranda
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href="/produk" className="hover:text-moss">
            Belanja
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <Link href={`/produk?category=${product.category?.slug}`} className="hover:text-moss">
            {product.category?.name}
          </Link>
          <ChevronRight className="h-3 w-3 shrink-0" />
          <span className="truncate text-ink">{product.name}</span>
        </div>
      </div>

      <section className="container-page py-8 md:py-12">
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <div>
            <PetVisual
              name={product.name}
              emoji={getProductEmoji(product.slug, product.category?.emoji ?? "🐾")}
              imageUrl={product.image_url}
              priority
              className="aspect-square w-full rounded-[2.2rem] shadow-[0_30px_60px_-40px_rgba(24,35,27,0.5)]"
              sizes="(min-width: 1024px) 50vw, 100vw"
            >
              <div className="absolute left-4 top-4 flex gap-2">
                <Badge tone="moss">{product.brand ?? "Pawnesia"}</Badge>
                {product.is_featured ? <Badge tone="gold">Favorit</Badge> : null}
              </div>
            </PetVisual>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { icon: Truck, title: "Dikirim cepat", text: "Same day Jabodetabek" },
                { icon: ShieldCheck, title: "100% original", text: "Dari distributor resmi" },
                { icon: PackageCheck, title: "Kemasan aman", text: "Bubble wrap ekstra" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-sand-dark/45 bg-cream-soft px-3 py-3 text-center"
                >
                  <item.icon className="mx-auto h-4 w-4 text-moss" />
                  <p className="mt-1.5 text-[0.7rem] font-semibold leading-tight text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[0.6rem] leading-tight text-ink-soft/65">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[0.72rem] font-bold uppercase tracking-[0.16em] text-moss">
                {product.category?.name ?? "Perlengkapan"}
              </span>
              <span className="inline-flex items-center gap-1 text-[0.7rem] text-ink-soft/60">
                <Heart className="h-3.5 w-3.5" /> {product.review_count + 100} disukai
              </span>
            </div>
            <h1 className="mt-2 text-[2.25rem] leading-[1.05] md:text-[2.8rem]">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StarRating rating={averageRating} count={product.review_count} size="md" />
              <span className="h-3 w-px bg-sand-dark" />
              <span className="text-[0.72rem] text-ink-soft/70">
                {product.species.map((species) => SPECIES_LABEL[species] ?? species).join(" · ")}
              </span>
              {product.age_group ? (
                <Badge tone="outline">{product.age_group}</Badge>
              ) : null}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-soft">
              {product.description}
            </p>

            <div className="mt-5 flex items-end gap-3 rounded-2xl bg-sand/35 px-5 py-4">
              <div>
                <p className="text-[0.68rem] font-medium uppercase tracking-wide text-ink-soft/60">
                  Harga mulai
                </p>
                <p className="mt-1 text-[1.7rem] font-bold leading-none tracking-tight text-ink">
                  {formatIDR(minPrice)}
                </p>
              </div>
              <span className="mb-0.5 rounded-full bg-white/70 px-3 py-1 text-[0.68rem] font-medium text-ink-soft">
                {totalStock > 0 ? `${totalStock} unit tersedia` : "Stok habis"}
              </span>
            </div>

            <div className="mt-6">
              <AddToCartForm variants={product.variants} productName={product.name} />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-sand-dark/40 pt-4 text-[0.7rem] text-ink-soft/70">
              <span className="inline-flex items-center gap-1.5">
                <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                Ulasan asli pelanggan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-moss" />
                Gratis ongkir min. 300rb
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-8 pb-14 lg:grid-cols-[1fr_0.75fr]">
        <article className="rounded-[2rem] border border-sand-dark/45 bg-cream-soft p-6 md:p-8">
          <h2 className="text-2xl">Tentang produk ini</h2>
          <div className="prose-basic mt-4 text-sm leading-relaxed text-ink-soft">
            <p>{product.description}</p>
            <p>
              Dikemas dalam kemasan yang menjaga aroma dan kualitas. Simpan di tempat sejuk dan
              kering, jauh dari sinar matahari langsung. Selalu sediakan air minum bersih untuk
              sahabat berbulu.
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-sand/30 px-4 py-3">
              <p className="text-[0.65rem] font-bold uppercase tracking-wide text-ink-soft/60">Berat produk</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {product.weight_grams >= 1000
                  ? `${(product.weight_grams / 1000).toFixed(1).replace(".", ",")} kg`
                  : `${product.weight_grams} g`}
              </p>
            </div>
            <div className="rounded-2xl bg-sand/30 px-4 py-3">
              <p className="text-[0.65rem] font-bold uppercase tracking-wide text-ink-soft/60">Untuk</p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {product.species.map((species) => SPECIES_LABEL[species] ?? species).join(", ")}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3 text-sm">
            <details className="group rounded-2xl border border-sand-dark/45 bg-white/50 px-4 py-3" open>
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink [&::-webkit-details-marker]:hidden">
                Cara penyimpanan
                <ChevronRight className="h-4 w-4 transition group-open:rotate-90" />
              </summary>
              <p className="mt-2.5 text-[0.8rem] leading-relaxed text-ink-soft">
                Simpan di wadah tertutup, suhu ruang, dan hindari kelembapan. Untuk pakan basah,
                simpan sisa di kulkas maksimal 24 jam.
              </p>
            </details>
            <details className="group rounded-2xl border border-sand-dark/45 bg-white/50 px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-ink [&::-webkit-details-marker]:hidden">
                Pengiriman & pengembalian
                <ChevronRight className="h-4 w-4 transition group-open:rotate-90" />
              </summary>
              <p className="mt-2.5 text-[0.8rem] leading-relaxed text-ink-soft">
                Pesanan sebelum pukul 15.00 WIB dikirim hari yang sama untuk Jabodetabek. Produk
                rusak atau salah kirim dapat diklaim maksimal 2×24 jam setelah diterima dengan
                foto pendukung.
              </p>
            </details>
          </div>
        </article>

        <aside className="rounded-[2rem] border border-sand-dark/45 bg-cream-soft p-6 md:p-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl">Ulasan pelanggan</h2>
              <p className="mt-1 text-[0.72rem] text-ink-soft/70">
                {reviews.length > 0 ? `${reviews.length} ulasan terverifikasi` : "Belum ada ulasan tertulis"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-ink">{averageRating.toFixed(1)}</p>
              <StarRating rating={averageRating} />
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-2xl bg-sand/30 px-4 py-6 text-center text-xs leading-relaxed text-ink-soft">
                Produk ini punya {product.review_count} rating. Jadilah yang pertama menulis
                ulasan setelah pesananmu selesai.
              </div>
            ) : (
              reviews.slice(0, 4).map((review) => (
                <div key={review.id} className="border-b border-sand-dark/35 pb-4 last:border-none last:pb-0">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-sage text-[0.65rem] font-bold text-moss-dark">
                      {initials(review.reviewer_name || review.profile?.full_name || "Pelanggan")}
                    </span>
                    <div>
                      <p className="text-[0.78rem] font-semibold text-ink">
                        {review.reviewer_name || review.profile?.full_name || "Pelanggan"}
                      </p>
                      <p className="text-[0.62rem] text-ink-soft/60">{formatDate(review.created_at)}</p>
                    </div>
                    <span className="ml-auto flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          className={
                            index < review.rating
                              ? "h-3 w-3 fill-gold text-gold"
                              : "h-3 w-3 text-sand-dark"
                          }
                        />
                      ))}
                    </span>
                  </div>
                  <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-soft">{review.comment}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      </section>

      {related.length > 0 ? (
        <section className="container-page pb-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="eyebrow mb-2">Mungkin cocok juga</p>
              <h2 className="text-2xl md:text-3xl">Lengkapi kebutuhan {product.species[0] === "kucing" ? "kucingmu" : "mereka"}</h2>
            </div>
            <Link href={`/produk?category=${product.category?.slug}`} className="text-sm font-semibold text-moss">
              Lihat kategori →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            brand: { "@type": "Brand", name: product.brand ?? "Pawnesia" },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: averageRating.toFixed(1),
              reviewCount: Math.max(product.review_count, reviews.length),
            },
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "IDR",
              lowPrice: minPrice,
              availability: totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            },
          }),
        }}
      />
    </>
  );
}
