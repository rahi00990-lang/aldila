"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/contexts/ToastContext";

export default function PaymentPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const amount = searchParams.get("amount") || "0";
    const { showToast } = useToast();

    const [phoneNumber, setPhoneNumber] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("bkash");

    const handlePayment = () => {
        if (!phoneNumber || phoneNumber.length < 11) {
            showToast("সঠিক ফোন নম্বর দিন", "error");
            return;
        }

        // Navigate to confirmation page with all details
        router.push(`/recharge/confirm?amount=${amount}&phone=${phoneNumber}&method=${paymentMethod}`);
    };

    return (
        <div className="pb-20 min-h-screen bg-background">
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-yellow-500 to-orange-400 p-6 pb-8">
                <div className="flex items-center gap-4 text-white mb-6">
                    <Link href="/recharge">
                        <ArrowLeft className="w-6 h-6" />
                    </Link>
                    <h1 className="text-lg font-bold">AldilaPay</h1>
                </div>
                <div className="text-center">
                    <p className="text-sm text-white/80">অর্ডার আইডি: GPGO1741895335692778</p>
                    <div className="text-4xl font-bold text-white mt-2">{amount} টাকা</div>
                </div>
            </div>

            {/* Form Container */}
            <div className="p-6 space-y-6 -mt-4 bg-background rounded-t-3xl relative z-10">
                {/* Phone Number Input */}
                <div className="space-y-2">
                    <label className="text-sm font-bold text-white">আপনার নাম্বার</label>
                    <input
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="e.g 01XXXXXXXXX"
                        className="w-full bg-muted/20 border border-border rounded-lg p-4 text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                    />
                </div>

                {/* Payment Method Selection */}
                <div className="space-y-3">
                    <label className="text-sm font-bold text-white">পেমেন্ট নম্বার</label>

                    {/* Bkash */}
                    <button
                        onClick={() => setPaymentMethod("bkash")}
                        className={`w-full p-4 rounded-lg border-2 flex items-center gap-3 transition-all ${paymentMethod === "bkash"
                                ? "border-pink-500 bg-pink-500/10"
                                : "border-border bg-card"
                            }`}
                    >
                        <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">B</span>
                        </div>
                        <span className="font-bold text-white">Bkash</span>
                    </button>

                    {/* Nagad */}
                    <button
                        onClick={() => setPaymentMethod("nagad")}
                        className={`w-full p-4 rounded-lg border-2 flex items-center gap-3 transition-all ${paymentMethod === "nagad"
                                ? "border-orange-500 bg-orange-500/10"
                                : "border-border bg-card"
                            }`}
                    >
                        <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">N</span>
                        </div>
                        <span className="font-bold text-white">Nagad</span>
                    </button>

                    {/* Rocket */}
                    <button
                        onClick={() => setPaymentMethod("rocket")}
                        className={`w-full p-4 rounded-lg border-2 flex items-center gap-3 transition-all ${paymentMethod === "rocket"
                                ? "border-purple-500 bg-purple-500/10"
                                : "border-border bg-card"
                            }`}
                    >
                        <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold text-lg">R</span>
                        </div>
                        <span className="font-bold text-white">Rocket</span>
                    </button>
                </div>

                {/* Submit Button */}
                <button
                    onClick={handlePayment}
                    className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg"
                >
                    পেমেন্ট যান
                </button>

                {/* Instructions */}
                <div className="text-xs text-muted-foreground space-y-1">
                    <p>১. এখানে ক্লিক করার পরেই তখনই আমার পেমেন্ট জমা দিয়ে এবং এই পেমেন্ট সংরক্ষণ করিয়ে দিন। আমরা আপনার সবকিছু নিশ্চিত করে দেব।</p>
                </div>
            </div>
        </div>
    );
}
