import Image from "next/image";
import Link from "next/link";

export function BrandLogo({ size = 32 }: { size?: number }) {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-bold text-base tracking-tight"
    >
      <Image
        src="/logo.svg"
        alt="ShortlistCV logo"
        width={size}
        height={size}
        className="rounded-lg"
        priority
      />
      <span>shortlistcv</span>
    </Link>
  );
}
