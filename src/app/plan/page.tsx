"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, Clock, CheckCircle, Star } from "lucide-react";
import Link from "next/link";

interface VIPPurchase {
    id: string;
    vipLevel: number;
    price: number;
    date: string;
    type: string;
}

export default function PlanPage() {
    const [activePlan, setActivePlan] = useState<VIPPurchase | null>(null);
    const [daysRemaining, setDaysRemaining] = useState(0);

    useEffect(() => {
        // Get VIP purchases from localStorage
        const purchases = JSON.parse(localStorage.getItem("vip_purchases") || "[]");

        if (purchases.length > 0) {
            // Get the most recent purchase
            const latestPurchase = purchases[0];
            setActivePlan(latestPurchase);

            // Calculate days remaining (assuming 30 days validity)
            const purchaseDate = new Date(latestPurchase.date);
            const expiryDate = new Date(purchaseDate);
            expiryDate.setDate(expiryDate.getDate() + 30); // 30 days validity

            const today = new Date();
            const diffTime = expiryDate.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            setDaysRemaining(diffDays > 0 ? diffDays : 0);
        }
    }, []);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('bn-BD', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getExpiryDate = (dateString: string) => {
        const date = new Date(dateString);
        date.setDate(date.getDate() + 30);
        return formatDate(date.toISOString());
    };

    return (
        <div className="pb-20 min-h-screen bg-background p-4 space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4 text-white mb-6">
                <Link href="/profile">
                    <ArrowLeft className="w-6 h-6" />
                </Link>
                <h1 className="text-xl font-bold text-primary">প্ল্যান বিবরণ</h1>
            </div>

            {activePlan ? (
                <>
                    {/* Active Plan Card */}
                    <div className="bg-gradient-to-br from-primary/20 to-primary/5 p-6 rounded-xl border-2 border-primary/50 shadow-lg space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Star className="w-6 h-6 text-primary fill-primary" />
                                <h2 className="text-2xl font-bold text-white">VIP {activePlan.vipLevel}</h2>
                            </div>
                            <div className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-bold">
                                সক্রিয়
                            </div>
                        </div>

                        <div className="bg-card/50 p-4 rounded-lg space-y-3">
                            {/* Purchase Date */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Calendar className="w-4 h-4" />
                                    <span className="text-sm">ক্রয়ের তারিখ:</span>
                                </div>
                                <span className="font-bold text-white">{formatDate(activePlan.date)}</span>
                            </div>

                            {/* Expiry Date */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Calendar className="w-4 h-4" />
                                    <span className="text-sm">মেয়াদ শেষ:</span>
                                </div>
                                <span className="font-bold text-white">{getExpiryDate(activePlan.date)}</span>
                            </div>

                            {/* Days Remaining */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <Clock className="w-4 h-4" />
                                    <span className="text-sm">অবশিষ্ট দিন:</span>
                                </div>
                                <span className={`font-bold text-lg ${daysRemaining > 10 ? 'text-primary' :
                                        daysRemaining > 3 ? 'text-yellow-500' : 'text-red-500'
                                    }`}>
                                    {daysRemaining} দিন
                                </span>
                            </div>

                            {/* Price */}
                            <div className="flex items-center justify-between pt-2 border-t border-border/50">
                                <span className="text-muted-foreground text-sm">প্ল্যান মূল্য:</span>
                                <span className="font-bold text-primary text-lg">৳{activePlan.price.toLocaleString()}</span>
                            </div>
                        </div>
                    </div>

                    {/* Plan Benefits */}
                    <div className="bg-card p-6 rounded-xl border border-border space-y-4">
                        <h3 className="text-lg font-bold text-primary flex items-center gap-2">
                            <CheckCircle className="w-5 h-5" />
                            প্ল্যান সুবিধা
                        </h3>
                        <ul className="space-y-3">
                            {[
                                "দৈনিক বোনাস পান",
                                "বিশেষ টাস্ক এক্সেস",
                                "দ্রুত উইথড্র প্রসেসিং",
                                "অগ্রাধিকার সাপোর্ট",
                                "এক্সট্রা রেফার বোনাস"
                            ].map((benefit, i) => (
                                <li key={i} className="flex items-center gap-3 text-sm">
                                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                                    <span className="text-muted-foreground">{benefit}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Renewal Info */}
                    {daysRemaining < 7 && (
                        <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-xl">
                            <p className="text-yellow-500 text-sm text-center">
                                ⚠️ আপনার প্ল্যান শীঘ্রই মেয়াদ শেষ হবে। প্রোডাক্ট পেজ থেকে নতুন প্ল্যান ক্রয় করুন।
                            </p>
                        </div>
                    )}

                    {/* Upgrade Button */}
                    <Link
                        href="/products"
                        className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-xl hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(132,204,22,0.3)] flex items-center justify-center gap-2"
                    >
                        <Star className="w-5 h-5" />
                        আপগ্রেড করুন
                    </Link>
                </>
            ) : (
                <>
                    {/* No Active Plan */}
                    <div className="bg-card p-8 rounded-xl border border-border text-center space-y-4">
                        <div className="w-20 h-20 bg-muted/20 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Star className="w-10 h-10 text-muted-foreground" />
                        </div>
                        <h2 className="text-xl font-bold text-white">কোনো সক্রিয় প্ল্যান নেই</h2>
                        <p className="text-muted-foreground text-sm">
                            একটি VIP প্ল্যান ক্রয় করে বিশেষ সুবিধা উপভোগ করুন
                        </p>
                    </div>

                    {/* Buy Plan Button */}
                    <Link
                        href="/products"
                        className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-xl hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(132,204,22,0.3)] flex items-center justify-center gap-2"
                    >
                        <Star className="w-5 h-5" />
                        প্ল্যান ক্রয় করুন
                    </Link>
                </>
            )}
        </div>
    );
}
