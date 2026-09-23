import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Shared horizontal container for public marketing pages. */
export const publicContainerClass =
  "mx-auto w-[92%] max-w-[1500px] px-4 sm:px-5 lg:px-6";