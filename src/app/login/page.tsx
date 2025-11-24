"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useToast } from "@/contexts/ToastContext";
import { Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
    const router = useRouter();
    const { showToast } = useToast();
    const [phoneNumber, setPhoneNumber] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!phoneNumber || !password) {
            showToast("সব তথ্য পূরণ করুন", "error");
            return;
        }

        if (phoneNumber.length < 11) {
            showToast("সঠিক ফোন নম্বর দিন", "error");
            return;
        }

        setLoading(true);

        try {
            // Convert phone to email format for Firebase (since Firebase doesn't support phone auth in web without SMS)
            const email = `${phoneNumber}@aldila.com`;
            await signInWithEmailAndPassword(auth, email, password);

            showToast("সফলভাবে লগইন হয়েছে!", "success");
            router.push("/");
        } catch (error: any) {
            console.error("Login error:", error);
            if (error.code === "auth/user-not-found") {
                showToast("ব্যবহারকারী খুঁজে পাওয়া যায়নি", "error");
            } else if (error.code === "auth/wrong-password") {
                showToast("ভুল পাসওয়ার্ড", "error");
            } else {
                showToast("লগইন ব্যর্থ হয়েছে", "error");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#1a2f2f] via-[#1f3838] to-[#1a2f2f] flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo/Header */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">hoechs</h1>
                    <p className="text-sm text-gray-400">লগইন সিস্টেম - সাইন-ইন নির্বাচন</p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleLogin} className="bg-[#2a4444]/50 backdrop-blur-sm p-6 rounded-xl border border-[#3a5555] space-y-4">
                    {/* Phone Number */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-300">মোবাইল নাম্বার</label>
                        <input
                            type="tel"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="আপনার মোবাইল নাম্বার দিন"
                            className="w-full bg-[#1a2f2f] border border-[#3a5555] rounded-lg px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-colors"
                        />
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <label className="text-sm text-gray-300">পাসওয়ার্ড</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="আপনার পাসওয়ার্ড দিন"
                                className="w-full bg-[#1a2f2f] border border-[#3a5555] rounded-lg px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-primary transition-colors pr-12"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Remember Me */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="remember"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-4 h-4 rounded border-[#3a5555] bg-[#1a2f2f] text-primary focus:ring-primary focus:ring-offset-0"
                        />
                        <label htmlFor="remember" className="text-sm text-gray-300">
                            আমাকে মনে রাখো
                        </label>
                    </div>

                    {/* Login Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-primary hover:opacity-90 text-black font-bold py-3 rounded-lg transition-opacity disabled:opacity-50"
                    >
                        {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
                    </button>

                    {/* Terms */}
                    <div className="flex items-start gap-2">
                        <input
                            type="checkbox"
                            id="terms"
                            className="mt-1 w-4 h-4 rounded border-[#3a5555] bg-[#1a2f2f] text-primary focus:ring-primary focus:ring-offset-0"
                            defaultChecked
                        />
                        <label htmlFor="terms" className="text-xs text-gray-400">
                            আমি সম্পূর্ণভাবে ব্যবহারকারীর শর্তাবলী মেনে চলবো
                        </label>
                    </div>

                    {/* Register Link */}
                    <div className="text-center pt-4">
                        <Link href="/register" className="text-sm text-primary hover:underline">
                            অ্যাকাউন্ট তৈরি করুন আমাদের নিবন্ধন করুন
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
