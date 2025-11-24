"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Copy, Phone, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/contexts/ToastContext";
import { useAuth } from "@/contexts/AuthContext";
import { collection, getDocs, query, where, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Image from "next/image";

interface PaymentMethod {
    id: string;
    type: string;
    name: string;
    accountNumber: string;
    accountName: string;
    instructions?: string;
    isActive: boolean;
}

export default function PaymentPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const amount = searchParams.get("amount") || "0";
    const { showToast } = useToast();
    const { user, userData } = useAuth();

    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
    const [transactionId, setTransactionId] = useState("");
    const [senderNumber, setSenderNumber] = useState("");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchPaymentMethods();
    }, []);

    const fetchPaymentMethods = async () => {
        try {
            const methodsQuery = query(
                collection(db, "paymentMethods"),
                where("isActive", "==", true)
            );
            const snapshot = await getDocs(methodsQuery);
            const methods = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as PaymentMethod[];

            setPaymentMethods(methods);
            if (methods.length > 0) {
                setSelectedMethod(methods[0]);
            }
        } catch (error) {
            console.error("Error fetching payment methods:", error);
            showToast("পেমেন্ট মেথড লোড করতে ব্যর্থ", "error");
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        showToast("কপি হয়েছে!", "success");
    };

    const handleVerify = async () => {
        if (!transactionId || !senderNumber) {
            showToast("সব তথ্য পূরণ করুন", "error");
            return;
        }

        if (!user || !userData) {
            showToast("লগইন করুন", "error");
            return;
        }

        setSubmitting(true);

        try {
            // Create deposit request
            await addDoc(collection(db, "depositRequests"), {
                userId: user.uid,
                phoneNumber: userData.phoneNumber,
                amount: parseFloat(amount),
                method: selectedMethod?.type,
                accountNumber: selectedMethod?.accountNumber,
                transactionId,
                senderNumber,
                status: "pending",
                createdAt: new Date().toISOString(),
            });

            showToast("রিকোয়েস্ট সফল! অ্যাপ্রুভাল এর জন্য অপেক্ষা করুন", "success");
            router.push("/");
        } catch (error) {
            console.error("Error submitting deposit:", error);
            showToast("রিকোয়েস্ট ব্যর্থ হয়েছে", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const getMethodColor = (type: string) => {
        switch (type.toLowerCase()) {
            case "bkash":
                return {
                    bg: "bg-pink-600",
                    border: "border-pink-500",
                    text: "text-pink-500",
                    bgLight: "bg-pink-500/10",
                };
            case "nagad":
                return {
                    bg: "bg-red-600",
                    border: "border-red-500",
                    text: "text-red-500",
                    bgLight: "bg-red-500/10",
                };
            case "rocket":
                return {
                    bg: "bg-purple-600",
                    border: "border-purple-500",
                    text: "text-purple-500",
                    bgLight: "bg-purple-500/10",
                };
            default:
                return {
                    bg: "bg-blue-600",
                    border: "border-blue-500",
                    text: "text-blue-500",
                    bgLight: "bg-blue-500/10",
                };
        }
    };

    const getMethodLogo = (type: string) => {
        const lowerType = type.toLowerCase();
        if (lowerType === "bkash" || lowerType === "nagad") {
            return `/assets/${lowerType}.png`;
        }
        return null;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!selectedMethod) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="text-center">
                    <p className="text-muted-foreground">কোনো পেমেন্ট মেথড উপলব্ধ নেই</p>
                    <Link href="/recharge" className="text-primary hover:underline mt-4 block">
                        ফিরে যান
                    </Link>
                </div>
            </div>
        );
    }

    const colors = getMethodColor(selectedMethod.type);
    const logo = getMethodLogo(selectedMethod.type);

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black">
            {/* Header */}
            <div className="bg-transparent p-4">
                <div className="flex items-center justify-between">
                    <Link href="/recharge">
                        <ArrowLeft className="w-6 h-6 text-white" />
                    </Link>
                    <button className="text-white">
                        <MessageSquare className="w-6 h-6" />
                    </button>
                </div>
            </div>

            {/* Brand Info */}
            <div className="text-center py-6">
                <div className="w-16 h-16 bg-blue-600 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <span className="text-white text-2xl font-bold">A</span>
                </div>
                <h1 className="text-white font-bold text-lg">Brand Name</h1>
                <p className="text-gray-400 text-sm">Invoice ID: 21H1_inv123456 📋</p>
            </div>

            {/* Contact Icons */}
            <div className="flex justify-center gap-4 mb-6">
                <button className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                    <Phone className="w-5 h-5 text-white" />
                </button>
                <button className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-white" />
                </button>
                <button className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                    <Phone className="w-5 h-5 text-white" />
                </button>
            </div>

            {/* Payment Method Selection */}
            <div className="px-4 mb-4">
                <div className="bg-blue-600 text-white text-center py-2 rounded-lg font-medium">
                    mobile banking
                </div>
            </div>

            {/* Method Buttons */}
            <div className="px-4 mb-6">
                <div className="grid grid-cols-4 gap-3">
                    {paymentMethods.map((method) => {
                        const methodLogo = getMethodLogo(method.type);
                        const isSelected = selectedMethod.id === method.id;

                        return (
                            <button
                                key={method.id}
                                onClick={() => setSelectedMethod(method)}
                                className={`bg-white rounded-lg p-3 transition-all ${isSelected ? "ring-2 ring-blue-500" : ""
                                    }`}
                            >
                                {methodLogo ? (
                                    <Image
                                        src={methodLogo}
                                        alt={method.name}
                                        width={60}
                                        height={30}
                                        className="w-full h-auto"
                                    />
                                ) : (
                                    <div className="text-center font-bold text-xs">
                                        {method.name}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Payment Card */}
            <div className={`mx-4 ${colors.bg} rounded-3xl p-6 text-white shadow-2xl`}>
                {/* Logo */}
                {logo && (
                    <div className="mb-4">
                        <Image
                            src={logo}
                            alt={selectedMethod.name}
                            width={80}
                            height={40}
                            className="h-10 w-auto"
                        />
                    </div>
                )}

                {/* Amount */}
                <div className="text-right mb-4">
                    <span className="text-2xl font-bold">৳ {amount}</span>
                </div>

                {/* Instructions Message */}
                <div className="bg-white/10 rounded-lg p-3 mb-4 text-sm">
                    পোস্টঃ টাকা পাঠানোর জন্য *১৮১# নম্বরে কল দিয়ে স্প্যাশ রেজিস্ট্রেশন করুন।
                </div>

                {/* Transaction Input */}
                <div className="mb-4">
                    <input
                        type="text"
                        placeholder="ট্রাঞ্জেকশন আইডি টাইপ করুন"
                        value={transactionId}
                        onChange={(e) => setTransactionId(e.target.value)}
                        className="w-full bg-white/20 border-0 rounded-lg px-4 py-3 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/40"
                    />
                </div>

                {/* Instructions */}
                <div className="space-y-2 mb-4">
                    <h4 className="font-bold text-sm">Instructions:</h4>
                    <ul className="space-y-1 text-xs">
                        <li>• *167# ডায়াল করে আপনার {selectedMethod.name} অ্যাকাউন্ট থেকে নিচের নাম্বারে টাকা পাঠান</li>
                        <li>• পরিমাণ: {amount}</li>
                        <li>• "Send Money" -এ ক্লিক করুন</li>
                        <li className="flex items-center gap-2">
                            • নাম্বার পাঠান দিতে হবে:{" "}
                            <span className="font-bold">{selectedMethod.accountNumber}</span>
                            <button
                                onClick={() => copyToClipboard(selectedMethod.accountNumber)}
                                className="p-1 bg-white/20 rounded hover:bg-white/30"
                            >
                                <Copy className="w-3 h-3" />
                            </button>
                        </li>
                        <li>• পরিমাণ {amount}</li>
                        <li>• নির্দিষ্ট সময়ের মধ্যে জমা দিতে হবে | পাঠানোর পরে {selectedMethod.name} মোবাইল অ্যাপ থেকে ট্রানস্যাকশন নম্বর যাচাই করুন</li>
                        <li>• সম্পূর্ণ সঠিক করে এই {selectedMethod.name} একাউন্ট এড করুন</li>
                        <li>• আপনি ব্যবহার করে SMS যাচাই</li>
                        <li>• আমরা Transaction ID নিয়া VERIFY করুন</li>
                    </ul>
                </div>

                {/* Sender Number Input */}
                <div className="mb-4">
                    <input
                        type="tel"
                        placeholder="আপনার নাম্বার লিখুন যেখান থেকে টাকা পাঠিয়েছেন"
                        value={senderNumber}
                        onChange={(e) => setSenderNumber(e.target.value)}
                        className="w-full bg-white/20 border-0 rounded-lg px-4 py-3 text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/40"
                    />
                </div>

                {/* Verify Button */}
                <button
                    onClick={handleVerify}
                    disabled={submitting}
                    className="w-full bg-white text-black font-bold py-3 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
                >
                    {submitting ? "অপেক্ষা করুন..." : "VERIFY"}
                </button>
            </div>

            {/* Bottom Spacing */}
            <div className="h-8"></div>
        </div>
    );
}
