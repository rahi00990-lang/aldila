"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ExternalLink, CheckCircle, Clock, TrendingUp, Award, ShoppingBag } from "lucide-react";
import { useToast } from "@/contexts/ToastContext";
import Link from "next/link";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface Task {
    id: string;
    title: string;
    description: string;
    reward: number;
    link: string;
    isActive: boolean;
}

interface TaskCompletion {
    taskId: string;
    startTime: number;
    completed: boolean;
    completedAt?: number;
}

export default function TasksPage() {
    const router = useRouter();
    const { user, userData, loading } = useAuth();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [tasksLoading, setTasksLoading] = useState(true);
    const [completions, setCompletions] = useState<TaskCompletion[]>([]);
    const [todayCompleted, setTodayCompleted] = useState(0);
    const [todayEarnings, setTodayEarnings] = useState(0);
    const [hasPlan, setHasPlan] = useState(false);
    const { showToast } = useToast();

    // Check authentication
    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    useEffect(() => {
        // Check if user has active plan from Firestore
        setHasPlan(userData?.isActive || false);

        // Fetch tasks from Firestore
        const fetchTasks = async () => {
            try {
                const tasksQuery = query(
                    collection(db, "tasks"),
                    where("isActive", "==", true)
                );
                const tasksSnapshot = await getDocs(tasksQuery);
                const tasksData = tasksSnapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Task[];
                setTasks(tasksData);
            } catch (error) {
                console.error("Error fetching tasks:", error);
            } finally {
                setTasksLoading(false);
            }
        };

        if (user) {
            fetchTasks();
        }

        // Load task completions from localStorage
        const saved = JSON.parse(localStorage.getItem("task_completions") || "[]");
        setCompletions(saved);

        // Calculate today's stats
        calculateTodayStats(saved);

        // Check for tasks that should be completed
        checkCompletions(saved);
    }, [user, userData]);

    const calculateTodayStats = (savedCompletions: TaskCompletion[]) => {
        const today = new Date().toDateString();
        const todayTasks = savedCompletions.filter(c => {
            if (!c.completedAt) return false;
            return new Date(c.completedAt).toDateString() === today;
        });

        setTodayCompleted(todayTasks.length);

        const earnings = todayTasks.reduce((sum, completion) => {
            const task = tasks.find(t => t.id === completion.taskId);
            return sum + (task?.reward || 0);
        }, 0);

        setTodayEarnings(earnings);
    };

    const checkCompletions = (savedCompletions: TaskCompletion[]) => {
        const now = Date.now();
        let updated = false;

        const updatedCompletions = savedCompletions.map(completion => {
            if (!completion.completed && now - completion.startTime >= 120000) { // 2 minutes
                updated = true;
                return { ...completion, completed: true, completedAt: now };
            }
            return completion;
        });

        if (updated) {
            setCompletions(updatedCompletions);
            localStorage.setItem("task_completions", JSON.stringify(updatedCompletions));
            calculateTodayStats(updatedCompletions);
        }
    };

    useEffect(() => {
        // Check every 10 seconds for tasks to complete
        const interval = setInterval(() => {
            checkCompletions(completions);
        }, 10000);

        return () => clearInterval(interval);
    }, [completions]);

    const handleGoClick = (task: Task) => {
        const existing = completions.find(c => c.taskId === task.id);

        if (existing && existing.completed) {
            showToast("এই টাস্ক ইতিমধ্যে সম্পন্ন হয়েছে", "info");
            return;
        }

        // If first click, start the timer
        if (!existing) {
            const newCompletion: TaskCompletion = {
                taskId: task.id,
                startTime: Date.now(),
                completed: false
            };

            const updated = [...completions, newCompletion];
            setCompletions(updated);
            localStorage.setItem("task_completions", JSON.stringify(updated));

            showToast("টাস্ক শুরু হয়েছে! লিংক ওপেন হচ্ছে...", "success");
        }

        // Always redirect (even on multiple clicks)
        window.open(task.link, '_blank');
    };

    const isTaskCompleted = (taskId: string) => {
        const completion = completions.find(c => c.taskId === taskId);
        return completion?.completed || false;
    };

    const isTaskInProgress = (taskId: string) => {
        const completion = completions.find(c => c.taskId === taskId);
        return completion && !completion.completed;
    };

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

    // If no plan purchased, show message
    if (!hasPlan) {
        return (
            <div className="pb-20 min-h-screen bg-background p-4 flex items-center justify-center">
                <div className="max-w-md w-full space-y-6">
                    <div className="bg-card p-8 rounded-xl border border-border text-center space-y-4">
                        <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                            <ShoppingBag className="w-10 h-10 text-primary" />
                        </div>
                        <h2 className="text-2xl font-bold text-white">Plan প্রয়োজন!</h2>
                        <p className="text-muted-foreground">
                            টাস্ক দেখতে এবং সম্পন্ন করতে আপনাকে প্রথমে একটি VIP Plan কিনতে হবে।
                        </p>
                        <Link
                            href="/"
                            className="inline-block w-full bg-primary text-primary-foreground font-bold py-3 rounded-xl hover:opacity-90 transition-opacity"
                        >
                            Plan কিনুন
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="pb-20 min-h-screen bg-background p-4 space-y-6">
            {/* Header */}
            <div className="text-center space-y-2">
                <h1 className="text-2xl font-bold text-primary">দৈনিক টাস্ক</h1>
                <p className="text-sm text-muted-foreground">টাস্ক সম্পন্ন করে আয় করুন</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
                {/* Completed Tasks */}
                <div className="bg-card p-4 rounded-xl border border-border text-center space-y-2">
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <CheckCircle className="w-4 h-4" />
                        <span className="text-xs">আজকের সম্পন্ন</span>
                    </div>
                    <div className="text-2xl font-bold text-primary">{todayCompleted}</div>
                    <p className="text-xs text-muted-foreground">টাস্ক</p>
                </div>

                {/* Today's Earnings */}
                <div className="bg-card p-4 rounded-xl border border-border text-center space-y-2">
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-xs">আজকের আয়</span>
                    </div>
                    <div className="text-2xl font-bold text-primary">৳{todayEarnings}</div>
                    <p className="text-xs text-muted-foreground">টাকা</p>
                </div>
            </div>

            {/* Tasks List */}
            <div className="space-y-3">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" />
                    উপলব্ধ টাস্ক
                </h2>

                {tasksLoading ? (
                    <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                        <p className="text-muted-foreground">Loading tasks...</p>
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="bg-card p-8 rounded-xl border border-border text-center">
                        <p className="text-muted-foreground">No tasks available at the moment</p>
                    </div>
                ) : (
                    tasks.map((task) => {
                        const completed = isTaskCompleted(task.id);
                        const inProgress = isTaskInProgress(task.id);

                        return (
                            <div
                                key={task.id}
                                className={`bg-card p-4 rounded-xl border transition-all ${completed
                                    ? 'border-primary/50 bg-primary/5'
                                    : 'border-border hover:border-primary/30'
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-center gap-2">
                                            <h3 className="font-bold text-white">{task.title}</h3>
                                            {completed && (
                                                <CheckCircle className="w-5 h-5 text-primary" />
                                            )}
                                            {inProgress && (
                                                <Clock className="w-5 h-5 text-yellow-500 animate-pulse" />
                                            )}
                                        </div>
                                        <p className="text-sm text-muted-foreground">{task.description}</p>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1 text-primary font-bold">
                                                <span>৳{task.reward}</span>
                                            </div>
                                            {completed && (
                                                <span className="text-xs text-primary">✓ সম্পন্ন</span>
                                            )}
                                            {inProgress && (
                                                <span className="text-xs text-yellow-500">⏳ প্রসেসিং...</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Go Button */}
                                    <button
                                        onClick={() => handleGoClick(task)}
                                        disabled={completed}
                                        className={`px-6 py-3 rounded-lg font-bold text-sm transition-all flex items-center gap-2 ${completed
                                            ? 'bg-muted/20 text-muted-foreground cursor-not-allowed'
                                            : 'bg-primary text-primary-foreground hover:opacity-90 hover:scale-105'
                                            }`}
                                    >
                                        {completed ? (
                                            <>
                                                <CheckCircle className="w-4 h-4" />
                                                Done
                                            </>
                                        ) : (
                                            <>
                                                <ExternalLink className="w-4 h-4" />
                                                Go
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Info Box */}
            <div className="bg-primary/10 border border-primary/30 p-4 rounded-xl">
                <h4 className="text-primary font-bold mb-2 text-sm">নির্দেশাবলী:</h4>
                <ul className="space-y-1 text-xs text-muted-foreground">
                    <li>• "Go" বাটনে ক্লিক করে টাস্ক সম্পন্ন করুন</li>
                    <li>• প্রতিটি টাস্ক সঠিকভাবে সম্পন্ন না করলে আপনার অ্যাকাউন্ট বাতিল হয়ে জেতে পার</li>
                    <li>• সম্পন্ন হলে স্বয়ংক্রিয়ভাবে টাকা যুক্ত হবে</li>
                    <li>• প্রতিদিন নতুন টাস্ক পাবেন</li>
                </ul>
            </div>
        </div>
    );
}
