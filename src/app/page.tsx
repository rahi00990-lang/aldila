"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { StatsCard } from "@/components/StatsCard";
import { VipCard } from "@/components/VipCard";
import { QuickActions } from "@/components/QuickActions";
import { PieChart } from "lucide-react";
import { Notice } from "@/components/Notice";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Banner {
  id: string;
  imageUrl: string;
  title?: string;
  link?: string;
  order: number;
  isActive: boolean;
}

interface Plan {
  id: string;
  level: number;
  dailyIncome: number;
  totalRevenue: number;
  price: number;
  validity: number;
  maxPurchase: number;
  isActive: boolean;
}

export default function Home() {
  const { user, userData, loading } = useAuth();
  const router = useRouter();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch active banners
        const bannersQuery = query(
          collection(db, "banners"),
          where("isActive", "==", true)
        );
        const bannersSnapshot = await getDocs(bannersQuery);
        const bannersData = bannersSnapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as Banner))
          .sort((a, b) => a.order - b.order);
        setBanners(bannersData);

        // Fetch active plans
        const plansQuery = query(
          collection(db, "plans"),
          where("isActive", "==", true)
        );
        const plansSnapshot = await getDocs(plansQuery);
        const plansData = plansSnapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() } as Plan))
          .sort((a, b) => a.level - b.level);
        setPlans(plansData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setDataLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  // If not authenticated, don't render (will redirect)
  if (!user || !userData) {
    return null;
  }

  return (
    <div className="p-4 space-y-6">
      {/* Banner Slider */}
      {dataLoading ? (
        <div className="w-full h-40 bg-muted rounded-xl flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : banners.length > 0 ? (
        <div className="w-full h-40 bg-muted rounded-xl overflow-hidden relative">
          <img
            src={banners[0].imageUrl}
            alt={banners[0].title || "Banner"}
            className="w-full h-full object-cover"
            onClick={() => {
              if (banners[0].link) {
                window.open(banners[0].link, "_blank");
              }
            }}
          />
        </div>
      ) : (
        <div className="w-full h-40 bg-muted rounded-xl flex items-center justify-center text-muted-foreground border border-border">
          <span className="text-sm">No banners available</span>
        </div>
      )}

      {/* Scrolling Notice */}
      <Notice text="আমাদের প্ল্যাটফর্মে স্বাগতম! নিরাপদ ও লাভজনক ইনভেস্টমেন্ট পার্টনার! 🚀" />

      {/* Quick Actions */}
      <QuickActions />

      {/* Stats Grid - Real User Data */}
      <div className="bg-[#2d3b2d] p-4 rounded-xl border border-primary/20 space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <PieChart className="w-5 h-5" />
          <span className="font-bold">ব্যালেন্স ওভারভিউ</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatsCard
            label="হোম ব্যালেন্স"
            value={`৳${userData.balance.toFixed(2)}`}
            className="bg-white/5 border-none text-white"
          />
          <StatsCard
            label="আয়"
            value={`৳${userData.balance.toFixed(2)}`}
            className="bg-white/5 border-none text-white"
          />
          <StatsCard
            label="Refer Count"
            value={userData.referCount?.toString() || "0"}
            className="bg-white/5 border-none text-white"
          />
          <StatsCard
            label="Plan Level"
            value={userData.planLevel?.toString() || "0"}
            className="bg-white/5 border-none text-white"
          />
        </div>
      </div>

      {/* VIP Cards Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">VIP প্ল্যান</h2>
        {dataLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          </div>
        ) : plans.length > 0 ? (
          plans.map((plan) => (
            <VipCard
              key={plan.id}
              level={plan.level}
              dailyIncome={plan.dailyIncome}
              totalRevenue={plan.totalRevenue}
              price={plan.price}
              validity={plan.validity}
              maxPurchase={plan.maxPurchase}
            />
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No plans available at the moment
          </div>
        )}
      </div>
    </div>
  );
}
