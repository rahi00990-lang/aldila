"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Copy, Users, UserCheck, Search } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface ReferredUser {
    uid: string;
    phoneNumber: string;
    userId: string;
    createdAt: string;
    isActive: boolean;
}

export default function TeamPage() {
    const { user, userData, loading } = useAuth();
    const router = useRouter();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState<"all" | "active">("all");
    const [referredUsersList, setReferredUsersList] = useState<ReferredUser[]>([]);
    const [isLoadingList, setIsLoadingList] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    // Fetch referred users data
    useEffect(() => {
        const fetchReferredUsers = async () => {
            if (!userData?.referredUsers || userData.referredUsers.length === 0) return;

            setIsLoadingList(true);
            try {
                const usersData: ReferredUser[] = [];
                for (const uid of userData.referredUsers) {
                    const userDoc = await getDoc(doc(db, "users", uid));
                    if (userDoc.exists()) {
                        const data = userDoc.data();
                        usersData.push({
                            uid: uid,
                            phoneNumber: data.phoneNumber,
                            userId: data.userId,
                            createdAt: data.createdAt,
                            isActive: data.isActive || false
                        });
                    }
                }
                setReferredUsersList(usersData);
            } catch (error) {
                console.error("Error fetching referred users:", error);
            } finally {
                setIsLoadingList(false);
            }
        };

        if (userData) {
            fetchReferredUsers();
        }
    }, [userData]);

    const copyReferralLink = () => {
        if (!userData?.referralCode) return;

        const link = `${window.location.origin}/register?ref=${userData.referralCode}`;
        navigator.clipboard.writeText(link);
        showToast("লিংক কপি করা হয়েছে!", "success");
    };

    // Filter users based on active tab
    const displayedUsers = activeTab === "all"
        ? referredUsersList
        : referredUsersList.filter(u => u.isActive);

    if (loading || !userData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="pb-20 p-4 space-y-6">
            <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold">রেফার</h1>
                <p className="text-muted-foreground text-sm">বন্ধুদের আমন্ত্রণ জানান এবং পুরস্কার অর্জন করুন</p>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-card p-4 rounded-xl border border-border flex flex-col items-center justify-center h-24">
                    <span className="text-primary text-2xl font-bold">{userData.referCount || 0}</span>
                    <span className="text-muted-foreground text-xs">মোট সদস্য</span>
                </div>
                <div className="bg-card p-4 rounded-xl border border-border flex flex-col items-center justify-center h-24">
                    <span className="text-primary text-2xl font-bold">৳{(userData.referCount || 0) * 5}</span>
                    <span className="text-muted-foreground text-xs">মোট বোনাস</span>
                </div>
            </div>

            {/* Referral Link */}
            <div className="bg-card p-4 rounded-xl border border-border space-y-4">
                <h3 className="text-center font-bold">আপনার রেফারেল লিংক</h3>
                <div className="bg-muted p-3 rounded-lg break-all text-xs text-center text-muted-foreground">
                    {`${typeof window !== 'undefined' ? window.location.origin : ''}/register?ref=${userData.referralCode || '...'}`}
                </div>
                <button
                    onClick={copyReferralLink}
                    className="w-full bg-primary text-primary-foreground font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity"
                >
                    <Copy className="w-4 h-4" />
                    লিংক কপি করুন
                </button>
            </div>

            {/* Tabs */}
            <div className="flex p-1 bg-muted rounded-xl">
                <button
                    onClick={() => setActiveTab("all")}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === "all"
                            ? "bg-background text-primary shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                >
                    <Users className="w-4 h-4" />
                    Refer Member
                </button>
                <button
                    onClick={() => setActiveTab("active")}
                    className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${activeTab === "active"
                            ? "bg-background text-primary shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                >
                    <UserCheck className="w-4 h-4" />
                    Active Refer User
                </button>
            </div>

            {/* Users List */}
            <div className="space-y-3">
                {isLoadingList ? (
                    <div className="text-center py-8 text-muted-foreground">লোড হচ্ছে...</div>
                ) : displayedUsers.length > 0 ? (
                    displayedUsers.map((user) => (
                        <div key={user.uid} className="bg-card p-4 rounded-xl border border-border flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${user.isActive ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                                    }`}>
                                    <Users className="w-5 h-5" />
                                </div>
                                <div>
                                    <div className="font-bold">{user.phoneNumber}</div>
                                    <div className="text-xs text-muted-foreground">ID: {user.userId}</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className={`text-xs font-bold px-2 py-1 rounded-full ${user.isActive
                                        ? "bg-primary/20 text-primary"
                                        : "bg-muted text-muted-foreground"
                                    }`}>
                                    {user.isActive ? "Active" : "Inactive"}
                                </div>
                                <div className="text-[10px] text-muted-foreground mt-1">
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 text-muted-foreground bg-card rounded-xl border border-border border-dashed">
                        কোনো সদস্য পাওয়া যায়নি
                    </div>
                )}
            </div>
        </div>
    );
}
