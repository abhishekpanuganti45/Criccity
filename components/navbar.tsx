"use client";

import { useState } from "react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-black border-b border-gray-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <div className="flex-shrink-0">
            <a href="/" className="text-2xl font-[family-name:var(--font-luckiest)] tracking-wider text-white">
              CRICCITY
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}