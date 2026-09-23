"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Camera, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn, publicContainerClass } from "@/lib/utils";
import Link from "next/link";
import { useAuth, type UserRole } from "@/context/AuthContext";
import { useWebsiteSettings } from "@/hooks/useWebsiteSettings";

function getDashboardHref(role: UserRole | undefined): string {
  switch (role) {
    case "admin_transaksi":
      return "/admin";
    case "super_admin":
      return "/admin/super-admin";
    case "customer":
    default:
      return "/dashboard";
  }
}

const NAV_ITEMS = [
  { label: "Beranda", href: "/" },
  { label: "Tentang", href: "/tentang" },
  { label: "Layanan", href: "/layanan" },
  { label: "Galeri", href: "/galeri" },
  { label: "Artikel", href: "/artikel" },
  { label: "Kontak", href: "/kontak" },
];

/** Logo shown in the Navbar — uses skeleton when loading, actual image if available, else text fallback */
function NavbarLogo({
  logoUrl,
  studioName,
  isLoading,
}: {
  logoUrl: string | null;
  studioName: string;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="h-9 w-[120px] lg:h-10 lg:w-[140px] shrink-0 animate-pulse bg-gray-200/70 rounded-lg" />
    );
  }

  if (logoUrl) {
    return (
      <div className="relative h-9 w-[120px] lg:h-10 lg:w-[140px] shrink-0">
        <Image
          src={logoUrl}
          alt={`${studioName} logo`}
          fill
          className="object-contain object-left"
          priority
        />
      </div>
    );
  }

  // Fallback: icon + text (only shown if loading is finished AND logoUrl is null)
  return (
    <>
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#111827] transition-transform duration-300 group-hover:scale-105 shadow-sm lg:h-8 lg:w-8 lg:rounded-[10px]">
        <Camera className="h-3.5 w-3.5 text-[#C6A969] lg:h-4 lg:w-4" strokeWidth={2.5} aria-hidden="true" />
      </div>
      <div className="flex flex-col justify-center leading-none">
        <span className="text-[17px] font-bold leading-none tracking-tight text-[#111827] lg:text-[21px]">
          Frame
        </span>
        <span className="text-[11px] font-normal leading-none text-gray-500 mt-0.5 tracking-wide lg:mt-1 lg:text-[14px]">
          Studio
        </span>
      </div>
    </>
  );
}

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
  const { isLoggedIn, isLoading: isAuthLoading, user } = useAuth();
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();
  const bookingHref = isLoggedIn ? "/booking" : "/login";
  const dashboardHref = getDashboardHref(user?.role);

  useEffect(() => {
    const handleScroll = (): void => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleCloseSheet = (): void => {
    setIsSheetOpen(false);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 w-full transition-all duration-300 bg-white/80 backdrop-blur-xl border-b border-gray-200",
        isScrolled ? "shadow-sm" : ""
      )}
    >
      <nav
        aria-label="Main navigation"
        className={cn(
          "flex h-[60px] items-center justify-between md:h-[64px] lg:h-[64px]",
          publicContainerClass
        )}
      >
        <a
          href="#beranda"
          aria-label="Frame Studio - Beranda"
          className="group flex items-center gap-2 lg:gap-2.5"
        >
          <NavbarLogo
            logoUrl={siteSettings.logo_url}
            studioName={siteSettings.studio_name}
            isLoading={isSettingsLoading}
          />
        </a>

        <ul className="hidden items-center lg:flex lg:gap-7 xl:gap-8">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className="text-[15px] font-medium leading-none text-gray-600 transition-colors duration-200 hover:text-[#111827] lg:text-[15px]"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2.5 lg:flex">
          {!isAuthLoading &&
            (isLoggedIn ? (
              <Link href={dashboardHref}>
                <Button
                  variant="outline"
                  className="h-12 px-6 py-0 text-[15px] font-semibold leading-none text-[#111827] hover:bg-gray-50 rounded-[12px] border-[#E5E7EB] transition-colors"
                >
                  Dashboard
                </Button>
              </Link>
            ) : (
              <Link href="/login">
                <Button
                  variant="outline"
                  className="h-12 px-6 py-0 text-[15px] font-semibold leading-none text-[#111827] hover:bg-gray-50 rounded-[12px] border-[#E5E7EB] transition-colors"
                >
                  Masuk
                </Button>
              </Link>
            ))}
          <Link href={bookingHref}>
            <Button className="h-12 rounded-[12px] bg-[#111827] px-[26px] py-0 text-[15px] font-semibold leading-none text-white transition-all duration-200 hover:bg-[#1f2937]">
              Booking Sekarang
            </Button>
          </Link>
        </div>

        <div className="flex items-center lg:hidden">
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger
              className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#F8F8F8] text-[#111827] transition-colors duration-200 hover:bg-gray-100"
            >
              <Menu className="h-5 w-5" strokeWidth={2} />
            </SheetTrigger>
            <SheetContent side="right" className="flex w-full flex-col bg-white px-6 py-8 sm:max-w-sm border-[#E5E7EB] shadow-2xl">
              <div className="flex items-center justify-between">
                <SheetTitle className="flex items-center gap-2">
                  <NavbarLogo
                    logoUrl={siteSettings.logo_url}
                    studioName={siteSettings.studio_name}
                    isLoading={isSettingsLoading}
                  />
                </SheetTitle>
              </div>

              <ul className="mt-12 flex flex-col gap-6">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <SheetClose>
                      <a
                        href={item.href}
                        onClick={handleCloseSheet}
                        className="inline-block text-[18px] font-medium text-[#111827] transition-colors duration-200 hover:text-[#C6A969]"
                      >
                        {item.label}
                      </a>
                    </SheetClose>
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex flex-col gap-3 pb-6">
                {!isAuthLoading &&
                  (isLoggedIn ? (
                    <Link
                      href={dashboardHref}
                      onClick={handleCloseSheet}
                      className="w-full block"
                    >
                      <Button
                        variant="outline"
                        className="h-[48px] w-full rounded-[14px] border-[#E5E7EB] text-[15px] font-semibold text-[#111827] hover:bg-[#F8F8F8]"
                      >
                        Dashboard
                      </Button>
                    </Link>
                  ) : (
                    <Link href="/login" onClick={handleCloseSheet} className="w-full block">
                      <Button
                        variant="outline"
                        className="h-[48px] w-full rounded-[14px] border-[#E5E7EB] text-[15px] font-semibold text-[#111827] hover:bg-[#F8F8F8]"
                      >
                        Masuk
                      </Button>
                    </Link>
                  ))}
                <Link href={bookingHref} onClick={handleCloseSheet} className="w-full block">
                  <Button
                    className="h-[48px] w-full rounded-[14px] bg-[#111827] text-[15px] font-semibold text-white hover:bg-[#1f2937]"
                  >
                    Booking Sekarang
                  </Button>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
