"use client";

import { UserCircle } from "lucide-react";
import Link from "next/link";

export function Header() {
    return (
        <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center justify-between">
            {/* Left: Logo & Name */}
            <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <span className="font-bold text-primary-foreground text-lg">A</span>
                </div>
                <span className="font-bold text-xl tracking-tight">Aldila</span>
            </Link>

            {/* Right: Profile Icon */}
            <Link href="/profile" className="text-muted-foreground hover:text-primary transition-colors">
                <UserCircle className="w-8 h-8" />
            </Link>
        </header>
    );
}
