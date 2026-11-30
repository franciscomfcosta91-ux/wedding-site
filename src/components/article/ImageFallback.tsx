import Image from "next/image";
import { siteConfig } from "@/config/site";

/** Quiet brand placeholder for stories without an image (decorative only). */
export function ImageFallback() {
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center">
      <Image src={siteConfig.logo.monogram.src} alt="" width={64} height={64} className="size-14 opacity-25 mix-blend-multiply" />
    </div>
  );
}
