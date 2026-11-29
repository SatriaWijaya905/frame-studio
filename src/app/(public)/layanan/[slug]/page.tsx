import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock3, ImageIcon, MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import { SERVICE_BY_SLUG } from "@/data/layanan";

export async function generateStaticParams() {
  return Object.keys(SERVICE_BY_SLUG).map((slug) => ({ slug }));
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolve = async () => {
    const { slug } = await params;
    const service = SERVICE_BY_SLUG[slug];

    if (!service) {
      return notFound();
    }

    const Icon = service.icon;

    return (
      <main className="w-full bg-[#FFFFFF] text-[#111827]">
        <section className="w-full bg-[#FAFAFA] py-[120px]">
          <div className="mx-auto max-w-[1200px] px-6 lg:px-[40px]">
            <Link
              href="/layanan"
              className="mb-8 inline-flex items-center gap-2 text-[14px] font-medium text-[#111827] transition-colors hover:text-[#C98A2E]"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Layanan
            </Link>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
              <div className="overflow-hidden rounded-[32px] border border-[#E5E7EB] bg-white shadow-[0_16px_40px_rgba(17,24,39,0.08)]">
                <img
                  src={service.image}
                  alt={service.title}
                  className="h-[500px] w-full object-cover"
                />
              </div>

              <div>
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F0E4C9] bg-[#FFF8EF] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C98A2E]">
                  <Icon className="h-3.5 w-3.5" />
                  Layanan
                </div>

                <h1 className="text-[38px] font-bold leading-[1.1] tracking-tight text-[#111827] sm:text-[48px]">
                  {service.title}
                </h1>

                <p className="mt-6 text-[17px] leading-[1.8] text-gray-500">
                  {service.longDescription ?? service.description}
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-[20px] border border-[#E5E7EB] bg-white p-4">
                    <div className="flex items-center gap-2 text-[#C98A2E]">
                      <Clock3 className="h-4 w-4" />
                      <span className="text-[12px] font-semibold uppercase tracking-[0.15em]">Durasi</span>
                    </div>
                    <p className="mt-3 text-[14px] font-medium text-[#111827]">{service.duration}</p>
                  </div>

                  <div className="rounded-[20px] border border-[#E5E7EB] bg-white p-4">
                    <div className="flex items-center gap-2 text-[#C98A2E]">
                      <MapPin className="h-4 w-4" />
                      <span className="text-[12px] font-semibold uppercase tracking-[0.15em]">Lokasi</span>
                    </div>
                    <p className="mt-3 text-[14px] font-medium text-[#111827]">{service.location}</p>
                  </div>

                  <div className="rounded-[20px] border border-[#E5E7EB] bg-white p-4">
                    <div className="flex items-center gap-2 text-[#C98A2E]">
                      <ImageIcon className="h-4 w-4" />
                      <span className="text-[12px] font-semibold uppercase tracking-[0.15em]">Hasil</span>
                    </div>
                    <p className="mt-3 text-[14px] font-medium text-[#111827]">{service.results}</p>
                  </div>
                </div>

                <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                  <Link
                    href={`/booking?service=${encodeURIComponent(service.slug)}`}
                    className="inline-flex h-[52px] items-center justify-center rounded-full bg-[#111827] px-8 text-[15px] font-medium text-white transition-all hover:bg-[#1f2937]"
                  >
                    Booking Sekarang
                  </Link>
                  <Link
                    href="/kontak"
                    className="inline-flex h-[52px] items-center justify-center rounded-full border border-[#111827] px-8 text-[15px] font-medium text-[#111827] transition-all hover:bg-[#111827] hover:text-white"
                  >
                    Konsultasi Gratis
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full bg-white py-[80px]">
          <div className="mx-auto max-w-[1200px] px-6 lg:px-[40px]">
            {service.packages && (
              <div className="mb-12">
                <div className="mx-auto mb-8 max-w-2xl text-center">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#C98A2E]">
                    Pilihan Paket
                  </p>
                  <h2 className="mt-2 text-[30px] font-bold text-[#111827]">
                    Paket {service.title}
                  </h2>
                  <p className="mt-3 text-[15px] leading-[1.7] text-gray-500">
                    Pilih hasil digital atau cetak sesuai kebutuhan Anda.
                  </p>
                </div>
                <div className="grid gap-5 md:grid-cols-3">
                  {service.packages.map((pkg) => (
                    <article
                      key={pkg.name}
                      className="flex flex-col rounded-[24px] border border-[#E5E7EB] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
                    >
                      <h3 className="text-[19px] font-semibold text-[#111827]">{pkg.name}</h3>
                      <p className="mt-3 text-[26px] font-bold text-[#C98A2E]">
                        Rp{pkg.price.toLocaleString("id-ID")}
                      </p>
                      <ul className="mt-5 flex-1 space-y-3">
                        {pkg.features.map((feature) => (
                          <li key={feature} className="flex gap-2 text-[14px] leading-[1.6] text-gray-600">
                            <span className="text-[#C98A2E]" aria-hidden="true">✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-[32px] border border-[#E5E7EB] bg-[#FAFAFA] p-8 sm:p-10">
              <h2 className="text-[28px] font-bold text-[#111827]">Kenapa memilih {service.title}?</h2>
              <p className="mt-4 max-w-2xl text-[16px] leading-[1.8] text-gray-500">
                Setiap sesi disesuaikan dengan kebutuhan Anda agar hasil akhir terasa autentik, elegan, dan sesuai dengan karakter momen yang ingin diabadikan.
              </p>
              {service.highlights && (
                <ul className="mt-6 grid gap-3 sm:grid-cols-3">
                  {service.highlights.map((highlight) => (
                    <li key={highlight} className="rounded-[16px] bg-white p-4 text-[14px] leading-[1.65] text-gray-600">
                      {highlight}
                    </li>
                  ))}
                </ul>
              )}
              {service.backgroundOptions && service.photoSizes && (
                <div className="mt-6 flex flex-col gap-3 text-[14px] text-gray-600 sm:flex-row sm:gap-8">
                  <p><span className="font-semibold text-[#111827]">Background:</span> {service.backgroundOptions.join(", ")}</p>
                  <p><span className="font-semibold text-[#111827]">Ukuran:</span> {service.photoSizes.join(", ")}</p>
                </div>
              )}
              <div className="mt-8 flex justify-end">
                <Link
                  href="/layanan"
                  className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#111827] transition-colors hover:text-[#C98A2E]"
                >
                  Lihat semua layanan
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  };

  return resolve();
}
