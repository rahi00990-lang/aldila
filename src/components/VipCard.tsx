"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, X } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import { useAuth } from "@/contexts/AuthContext";

interface VipCardProps {
    level: number;
    dailyIncome: number;
    totalRevenue: number;
    price: number;
    validity: number;
    maxPurchase: number;
}

export function VipCard({ level, dailyIncome, totalRevenue, price, validity, maxPurchase }: VipCardProps) {
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();
    const { userData, purchasePlan } = useAuth();

    const handlePurchase = async () => {
        // Check if user has enough balance
        if (!userData || userData.balance < price) {
            showToast("আপনার পর্যাপ্ত ব্যালেন্স নেই!", "error");
            setShowConfirm(false);
            return;
        }

        setLoading(true);

        try {
            // Calculate expiry date
            const purchaseDate = new Date();
            const expiryDate = new Date(purchaseDate);
            expiryDate.setDate(expiryDate.getDate() + validity);

            // Create plan purchase object
            const planPurchase = {
                planId: `VIP${level}-${Date.now()}`,
                level: level,
                price: price,
                purchaseDate: purchaseDate.toISOString(),
                expiryDate: expiryDate.toISOString(),
                isActive: true
            };

            // Purchase plan (saves to Firestore, deducts balance, sets active badge)
            await purchasePlan(planPurchase);

            setLoading(false);
            setShowConfirm(false);
            showToast(`VIP ${level} সফলভাবে ক্রয় হয়েছে!`, "success");
        } catch (error) {
            console.error("Purchase error:", error);
            setLoading(false);
            showToast("ক্রয় ব্যর্থ হয়েছে!", "error");
        }
    };

    return (
        <>
            <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm transition-all duration-300 hover:shadow-[0_0_20px_rgba(132,204,22,0.2)] hover:border-primary/50 hover:-translate-y-1">
                <div className="p-4 flex items-center gap-4 border-b border-border/50">
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center">
                        {/* Placeholder Logo */}
                        <span className="text-black font-bold text-xl">A</span>
                    </div>
                    <h3 className="text-lg font-bold text-foreground">Aldila Vip {level}</h3>
                </div>

                <div className="p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-y-2 text-sm">
                        <div className="text-muted-foreground">দৈনিক ইনকাম</div>
                        <div className="text-primary font-bold text-right">৳{dailyIncome.toFixed(2)}</div>

                        <div className="text-muted-foreground">মোট রিটার্ন</div>
                        <div className="text-right font-medium">৳{totalRevenue.toLocaleString()}</div>

                        <div className="text-muted-foreground">সর্বোচ্চ পারচেস</div>
                        <div className="text-right font-medium">{maxPurchase}</div>

                        <div className="text-muted-foreground">মেয়াদ</div>
                        <div className="text-right font-medium">{validity} দিন</div>
                    </div>
                </div>

                <div className="p-4 bg-muted/20 flex items-center justify-between">
                    <div className="text-primary font-bold text-lg">৳{price.toLocaleString()}</div>
                    <button
                        onClick={() => setShowConfirm(true)}
                        className="bg-primary text-primary-foreground px-6 py-2 rounded-full font-bold text-sm hover:opacity-90 transition-opacity"
                    >
                        কিনুন ৳{price.toLocaleString()}
                    </button>
                </div>
            </div>

            {/* Confirmation Modal */}
            {showConfirm && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-xl border border-border p-6 max-w-sm w-full space-y-4 animate-in fade-in zoom-in duration-200">
                        {/* Header */}
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-primary">ক্রয় নিশ্চিত করুন</h3>
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="text-muted-foreground hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="space-y-3">
                            <div className="bg-muted/20 p-4 rounded-lg space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">প্যাকেজ:</span>
                                    <span className="font-bold">Aldila VIP {level}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">মূল্য:</span>
                                    <span className="font-bold text-primary text-lg">৳{price.toLocaleString()}</span>
                                </div>
                            </div>

                            <p className="text-sm text-muted-foreground text-center">
                                আপনার ওয়ালেট থেকে <span className="text-primary font-bold">৳{price.toLocaleString()}</span> টাকা কেটে নেওয়া হবে।
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirm(false)}
                                disabled={loading}
                                className="flex-1 bg-muted/30 text-white font-bold py-3 rounded-xl hover:bg-muted/40 transition-colors disabled:opacity-50"
                            >
                                বাতিল
                            </button>
                            <button
                                onClick={handlePurchase}
                                disabled={loading}
                                className="flex-1 bg-primary text-primary-foreground font-bold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                                {loading ? "প্রসেস হচ্ছে..." : "নিশ্চিত করুন"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
