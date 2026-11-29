"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import Image from "next/image";
import { Camera, ChevronDown, LayoutDashboard, LogOut, Menu } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

function getInitials(name: string | undefined): string {
  return name?.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "FS";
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
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isMobileProfileOpen, setIsMobileProfileOpen] = useState<boolean>(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const mobileProfileMenuRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileProfileTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuContentRef = useRef<HTMLDivElement>(null);
  const mobileProfileMenuContentRef = useRef<HTMLDivElement>(null);
  const { isLoggedIn, isLoading: isAuthLoading, user, logout } = useAuth();
  const { settings: siteSettings, isLoading: isSettingsLoading } = useWebsiteSettings();
  const bookingHref = isLoggedIn ? "/booking" : "/login";
  const dashboardHref = getDashboardHref(user?.role);

  const focusMenuItem = (menuRef: { current: HTMLDivElement | null }, last = false): void => {
    requestAnimationFrame(() => {
      const items = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]');
      if (items?.length) items[last ? items.length - 1 : 0].focus();
    });
  };

  const handleMenuKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
    isMobile: boolean
  ): void => {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex: number | undefined;

    switch (event.key) {
      case "ArrowDown":
        nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
        break;
      case "ArrowUp":
        nextIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = items.length - 1;
        break;
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        if (isMobile) {
          setIsMobileProfileOpen(false);
          mobileProfileTriggerRef.current?.focus();
        } else {
          setIsProfileOpen(false);
          profileTriggerRef.current?.focus();
        }
        return;
      default:
        return;
    }

    event.preventDefault();
    items[nextIndex]?.focus();
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    isMobile: boolean
  ): void => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const open = event.key === "ArrowDown";
    if (isMobile) {
      setIsMobileProfileOpen(true);
      focusMenuItem(mobileProfileMenuContentRef, !open);
    } else {
      setIsProfileOpen(true);
      focusMenuItem(profileMenuContentRef, !open);
    }
  };

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent): void => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (mobileProfileMenuRef.current && !mobileProfileMenuRef.current.contains(event.target as Node)) {
        setIsMobileProfileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsProfileOpen(false);
        setIsMobileProfileOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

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
    setIsMobileProfileOpen(false);
  };

  const handleLogout = async (): Promise<void> => {
    setIsProfileOpen(false);
    setIsMobileProfileOpen(false);
    setIsSheetOpen(false);
    try {
      await logout();
      window.location.assign("/");
    } catch (error) {
      console.error("[Navbar] Logout failed:", error);
    }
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
          <Link href={bookingHref}>
            <Button className="h-11 rounded-[12px] bg-[#111827] px-5 py-0 text-sm font-semibold leading-none text-white shadow-sm transition-all duration-200 hover:bg-[#1f2937] hover:shadow-md">
              Booking Sekarang
            </Button>
          </Link>
          {!isAuthLoading &&
            (isLoggedIn ? (
              <div className="relative" ref={profileMenuRef}>
                <button
                  ref={profileTriggerRef}
                  type="button"
                  onClick={() => setIsProfileOpen((open) => !open)}
                  onKeyDown={(event) => handleTriggerKeyDown(event, false)}
                  aria-label="Buka menu akun"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="menu"
                  aria-controls="navbar-profile-menu"
                  className="group flex h-11 w-[52px] flex-row-reverse items-center justify-start gap-0 rounded-full bg-transparent p-0 transition-shadow duration-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A969] focus-visible:ring-offset-2"
                >
                  <Avatar className="h-10 w-10 border border-[#E5E7EB] transition-[border-color,box-shadow] duration-200 group-hover:border-[#C6A969] group-hover:shadow-md">
                    <AvatarImage src={user?.avatar_url || undefined} alt={user?.name || "Foto profil"} />
                    <AvatarFallback className="bg-[#111827] text-xs font-bold tracking-wide text-white">
                      {getInitials(user?.name)}
                    </AvatarFallback>
                  </Avatar>
                  <ChevronDown
                    className={cn(
                      "h-3 w-3 text-gray-400 transition-all duration-200 group-hover:text-gray-600",
                      isProfileOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      ref={profileMenuContentRef}
                      id="navbar-profile-menu"
                      role="menu"
                      aria-label="Menu akun"
                      onKeyDown={(event) => handleMenuKeyDown(event, false)}
                      initial={{ opacity: 0, y: -4, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.14, ease: "easeOut" }}
                      className="absolute right-0 top-full z-[60] mt-2 w-56 max-w-[calc(100vw-2rem)] max-h-[calc(100dvh_-_5rem)] origin-top-right overflow-y-auto rounded-[14px] border border-[#E5E7EB] bg-white p-1.5 shadow-lg"
                    >
                      <Link
                        href={dashboardHref}
                        role="menuitem"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-[#111827] transition-colors duration-150 hover:bg-[#F8F8F8] focus-visible:bg-[#F8F8F8] focus-visible:outline-none"
                      >
                        <LayoutDashboard className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                        Dashboard
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleLogout()}
                        className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors duration-150 hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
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

              <div className="mt-auto pb-6">
                {!isAuthLoading && isLoggedIn ? (
                  <div className="flex items-center gap-2.5">
                    <Link href={bookingHref} onClick={handleCloseSheet} className="block min-w-0 flex-1">
                      <Button className="h-11 w-full rounded-[12px] bg-[#111827] px-4 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#1f2937] hover:shadow-md">
                        Booking Sekarang
                      </Button>
                    </Link>
                    <div className="relative shrink-0" ref={mobileProfileMenuRef}>
                      <button
                        ref={mobileProfileTriggerRef}
                        type="button"
                        onClick={() => setIsMobileProfileOpen((open) => !open)}
                        onKeyDown={(event) => handleTriggerKeyDown(event, true)}
                        aria-label="Buka menu akun"
                        aria-expanded={isMobileProfileOpen}
                        aria-haspopup="menu"
                        aria-controls="mobile-profile-menu"
                        className="group flex h-11 w-[52px] flex-row-reverse items-center justify-start gap-0 rounded-full bg-transparent p-0 transition-shadow duration-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A969] focus-visible:ring-offset-2"
                      >
                        <Avatar className="h-10 w-10 border border-[#E5E7EB] transition-[border-color,box-shadow] duration-200 group-hover:border-[#C6A969] group-hover:shadow-md">
                          <AvatarImage src={user?.avatar_url || undefined} alt={user?.name || "Foto profil"} />
                          <AvatarFallback className="bg-[#111827] text-xs font-bold tracking-wide text-white">
                            {getInitials(user?.name)}
                          </AvatarFallback>
                        </Avatar>
                        <ChevronDown
                          className={cn(
                            "h-3 w-3 text-gray-400 transition-all duration-200 group-hover:text-gray-600",
                            isMobileProfileOpen && "rotate-180"
                          )}
                          aria-hidden="true"
                        />
                      </button>
                      <AnimatePresence>
                        {isMobileProfileOpen && (
                          <motion.div
                            ref={mobileProfileMenuContentRef}
                            id="mobile-profile-menu"
                            role="menu"
                            aria-label="Menu akun"
                            onKeyDown={(event) => handleMenuKeyDown(event, true)}
                            initial={{ opacity: 0, y: 4, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.98 }}
                            transition={{ duration: 0.14, ease: "easeOut" }}
                            className="absolute bottom-full right-0 z-[60] mb-2 w-56 max-w-[calc(100vw-3rem)] max-h-[calc(100dvh_-_8rem)] origin-bottom-right overflow-y-auto rounded-[14px] border border-[#E5E7EB] bg-white p-1.5 shadow-lg"
                          >
                            <Link
                              href={dashboardHref}
                              role="menuitem"
                              onClick={handleCloseSheet}
                              className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-medium text-[#111827] transition-colors duration-150 hover:bg-[#F8F8F8] focus-visible:bg-[#F8F8F8] focus-visible:outline-none"
                            >
                              <LayoutDashboard className="h-4 w-4 text-[#6B7280]" aria-hidden="true" />
                              Dashboard
                            </Link>
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => void handleLogout()}
                              className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors duration-150 hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none"
                            >
                              <LogOut className="h-4 w-4" aria-hidden="true" />
                              Logout
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {!isAuthLoading && (
                      <Link href="/login" onClick={handleCloseSheet} className="block w-full">
                        <Button variant="outline" className="h-[48px] w-full rounded-[14px] border-[#E5E7EB] text-[15px] font-semibold text-[#111827] hover:bg-[#F8F8F8]">
                          Masuk
                        </Button>
                      </Link>
                    )}
                    <Link href={bookingHref} onClick={handleCloseSheet} className="block w-full">
                      <Button className="h-[48px] w-full rounded-[14px] bg-[#111827] text-[15px] font-semibold text-white hover:bg-[#1f2937]">
                        Booking Sekarang
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
}
