"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Wallet as WalletIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/contexts/ToastContext";

interface WalletData {
    id: string;
    name: string;
    method: string;
    accountNumber: string;
    status: string;
}

export default function WithdrawRequestPage() {
    const router = useRouter();
    const { showToast } = useToast();
    const [wallets, setWallets] = useState<WalletData[]>([]);
    const [selectedWallet, setSelectedWallet] = useState<string>("");
    const [amount, setAmount] = useState<string>("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const savedWallets = JSON.parse(localStorage.getItem("wallets") || "[]");
        setWallets(savedWallets);
        if (savedWallets.length > 0) {
            setSelectedWallet(savedWallets[0].id);
        }
    }, []);

    const handleWithdraw = () => {
        if (!selectedWallet) {
            showToast("একটি ওয়ালেট সিলেক্ট করুন", "error");
            return;
        }

        const amountNum = parseInt(amount);
        if (!amount || amountNum < 820) {
            showToast("ন্যূনতম উইথড্র ৳৮২০", "error");
            return;
        }

        setLoading(true);

        // Get the selected wallet details
        const wallet = wallets.find(w => w.id === selectedWallet);

        // Simulate withdrawal processing
        setTimeout(() => {
            const withdrawal = {
                id: Date.now().toString(),
                amount: amount,
                walletId: selectedWallet,
                walletMethod: wallet?.method,
                walletNumber: wallet?.accountNumber,
                status: "pending",
                date: new Date().toISOString(),
                type: "withdraw"
            };

            // Save to localStorage (transaction history)
            const existingTransactions = JSON.parse(localStorage.getItem("transactions") || "[]");
            const updatedTransactions = [withdrawal, ...existingTransactions];
            localStorage.setItem("transactions", JSON.stringify(updatedTransactions));

            setLoading(false);
            showToast("উইথড্র রিকোয়েস্ট সাবমিট হয়েছে!", "success");
            router.push("/withdraw");
        }, 1500);
    };

    if (wallets.length === 0) {
        return (
            <div className="pb-20 min-h-screen bg-background p-4 space-y-6">
                <div className="flex items-center gap-4 text-white mb-6">
                    <Link href="/withdraw">
                        <ArrowLeft className="w-6 h-6" />
                    </Link>
                    <h1 className="text-xl font-bold text-primary">উইথড্র</h1>
                </div>
                <div className="bg-card p-6 rounded-xl border border-border text-center space-y-4">
                    <p className="text-muted-foreground">প্রথমে একটি ওয়ালেট যুক্ত করুন</p>
                    <Link
                        href="/withdraw/add"
                        className="inline-block bg-primary text-primary-foreground font-bold py-3 px-6 rounded-xl hover:opacity-90 transition-opacity"
                    >
                        ওয়ালেট যুক্ত করুন
                    </Link>
                </div>
            </div>
        );
    }

    const selectedWalletData = wallets.find(w => w.id === selectedWallet);

    return (
        <div className="pb-20 min-h-screen bg-background p-4 space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4 text-white mb-6">
                <Link href="/withdraw">
                    <ArrowLeft className="w-6 h-6" />
                </Link>
                <h1 className="text-xl font-bold text-primary">উইথড্র</h1>
            </div>

            {/* Wallet Selection */}
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-primary font-bold text-sm">
                    <WalletIcon className="w-4 h-4" />
                    ওয়ালেট তথ্য
                </label>
                <select
                    value={selectedWallet}
                    onChange={(e) => setSelectedWallet(e.target.value)}
                    className="w-full bg-primary/20 border-2 border-primary/50 rounded-lg p-4 text-white font-bold capitalize focus:outline-none focus:border-primary transition-colors appearance-none"
                >
                    {wallets.map((wallet) => (
                        <option key={wallet.id} value={wallet.id} className="bg-card capitalize">
                            {wallet.method} - {wallet.accountNumber}
                        </option>
                    ))}
                </select>
            </div>

            {/* Amount Input */}
            <div className="space-y-2">
                <label className="flex items-center gap-2 text-primary font-bold text-sm">
                    <span className="text-lg">💰</span>
                    উইথড্রানের পরিমান
                </label>
                <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="অ্যামাউন্ট লিখুন (ন্যূনতম ৳৮২০)"
                    className="w-full bg-muted/20 border border-border rounded-lg p-4 text-white placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors"
                />
            </div>

            {/* Balance Info */}
            <div className="bg-card p-4 rounded-xl border border-border">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">বর্তমান ব্যালেন্স:</span>
                    <span className="font-bold text-primary text-lg">৳200.00</span>
                </div>
            </div>

            {/* Withdraw Button */}
            <button
                onClick={handleWithdraw}
                disabled={loading}
                className="w-full bg-primary text-primary-foreground font-bold py-4 rounded-xl hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(132,204,22,0.3)] flex items-center justify-center gap-2 disabled:opacity-50"
            >
                {loading ? "প্রসেস হচ্ছে..." : (
                    <>
                        <span className="text-xl">⚡</span> উইথড্রান করুন
                    </>
                )}
            </button>

            {/* Instructions */}
            <div className="bg-card p-4 rounded-xl border border-border space-y-2 text-xs text-muted-foreground">
                <h4 className="text-primary font-bold mb-2">উইথড্র নির্দেশাবলী</h4>
                <ul className="list-disc pl-4 space-y-1">
                    <li>ন্যূনতম উইথড্র ৳৮২০।</li>
                    <li>উইথড্র রিকোয়েস্ট ২৪ ঘন্টার মধ্যে প্রসেস হবে।</li>
                    <li>সঠিক ওয়ালেট তথ্য নিশ্চিত করুন।</li>
                </ul>
            </div>
        </div>
    );
}
