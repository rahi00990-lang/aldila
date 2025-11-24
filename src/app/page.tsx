"use client";

import { StatsCard } from "@/components/StatsCard";
import { VipCard } from "@/components/VipCard";
import { QuickActions } from "@/components/QuickActions";
import { PieChart } from "lucide-react";
import { Notice } from "@/components/Notice";

export default function Home() {
  return (
    <div className="p-4 space-y-6">
      {/* Hero / Slider Placeholder */}
      <div className="w-full h-40 bg-muted rounded-xl flex items-center justify-center text-muted-foreground border border-border">
        <span className="text-sm">Banner / Slider Area</span>
      </div>

      {/* Scrolling Notice */}
      <Notice text="আমাদের প্ল্যাটফর্মে স্বাগতম! নিরাপদ ও লাভজনক ইনভেস্টমেন্ট পার্টনার! 🚀" />

      {/* Quick Actions */}
      <QuickActions />

      {/* Stats Grid */}
      <div className="bg-[#2d3b2d] p-4 rounded-xl border border-primary/20 space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <PieChart className="w-5 h-5" />
          <span className="font-bold">ব্যালেন্স ওভারভিউ</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatsCard label="হোম ব্যালেন্স" value="৳200.00" className="bg-white/5 border-none text-white" />
          <StatsCard label="পণ্য" value="0" className="bg-white/5 border-none text-white" />
          <StatsCard label="আয়" value="৳ 200" className="bg-white/5 border-none text-white" />
          <StatsCard label="টিম" value="0" className="bg-white/5 border-none text-white" />
        </div>
      </div>

      {/* VIP Cards Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">VIP প্ল্যান</h2>
        <VipCard
          level={1}
          dailyIncome={7.00}
          totalRevenue={2100}
          price={3500}
          validity={300}
          maxPurchase={1}
        />
        <VipCard
          level={2}
          dailyIncome={19.23}
          totalRevenue={5769}
          price={9000}
          validity={300}
          maxPurchase={1}
        />
      </div>
    </div>
  );
}
