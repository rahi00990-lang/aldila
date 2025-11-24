"use client";

import { Copy } from "lucide-react";

export default function TeamPage() {
    return (
        <div className="p-4 space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold">রেফার</h1>
                <p className="text-muted-foreground text-sm">বন্ধুদের আমন্ত্রণ জানান এবং পুরস্কার অর্জন করুন</p>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-card p-4 rounded-xl border border-border flex flex-col items-center justify-center h-24">
                    <span className="text-primary text-2xl font-bold">0</span>
                    <span className="text-muted-foreground text-xs">মোট সদস্য</span>
                </div>
                <div className="bg-card p-4 rounded-xl border border-border flex flex-col items-center justify-center h-24">
                    <span className="text-primary text-2xl font-bold">৳0.00</span>
                    <span className="text-muted-foreground text-xs">মোট কমিশন</span>
                </div>
            </div>

            {/* Referral Link */}
            <div className="bg-card p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-center font-bold">আপনার রেফারেল লিংক</h3>
                <div className="bg-muted p-3 rounded-lg break-all text-xs text-center text-muted-foreground">
                    https://www.aldila.com/make/account?inviteCode=lbp431879bfz
                </div>
                <button className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                    COPY
                </button>
            </div>

            {/* Levels */}
            {[1, 2, 3].map((level) => (
                <div key={level} className="bg-card p-4 rounded-xl border border-border space-y-4">
                    <div className="flex justify-between items-center border-b border-border/50 pb-2">
                        <span className="font-bold">লেভেল {level}</span> // Fixed: level variable usage
                        <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full font-bold">
                            {level === 1 ? "13 %" : level === 2 ? "2 %" : "1 %"}
                        </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                            <div className="text-primary font-bold">৳0.00</div>
                            <div className="text-xs text-muted-foreground">কমিশন</div>
                        </div>
                        <div>
                            <div className="text-primary font-bold">৳0.00</div>
                            <div className="text-xs text-muted-foreground">রিচার্জ</div>
                        </div>
                        <div>
                            <div className="text-primary font-bold">0</div>
                            <div className="text-xs text-muted-foreground">সদস্য</div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
