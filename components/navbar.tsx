"use client";
import Link from "next/link";
import Image from "next/image";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200/50 bg-white backdrop-blur-lg shadow-sm">
      <nav className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex flex-row items-center gap-0">
  <Image
    src="/icon1.png"
    alt="CricCity Logo"
    width={38}
    height={38}
    className="relative top-[-4px] mr-[-6.8px]"
  />
  <span className="text-2xl  font-[family-name:var(--font-luckiest)] tracking-wider text-black">
    CRICCITY
  </span>
</Link>
      </nav>
    </header>
  );
}