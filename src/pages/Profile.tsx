// © 2025 Jeff. All rights reserved.
// Unauthorized copying, distribution, or modification of this file is strictly prohibited.

import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import {
  User,
  Edit,
  Save,
  TrendingUp,
  Calendar,
  Camera,
  CheckCircle,
  Loader,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import ProfilePictureUpload from "@/components/ProfilePictureUpload";

const COUNTRIES = [
  "Kenya",
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "India",
  "Nigeria",
  "South Africa",
  "Other",
];

const Profile = () => {
  const navigate = useNavigate();
  const { profile, user, updateProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAvatarUpload, setShowAvatarUpload] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    phone: "",
    company: "",
    country: "",
    location: "",
    avatar_url: "",
  });
  const [stats, setStats] = useState({
    total_projects: 0,
    completed_projects: 0,
    total_revenue: 0,
    completionRate: 0,
  });

  useEffect(() => {
    if (!user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        username: profile.username || "",
        phone: profile.phone || "",
        company: profile.company || "",
        country: profile.country || "",
        location: profile.location || "",
        avatar_url: profile.avatar_url || "",
      });
    }
  }, [profile]);

  useEffect(() => {
    if (profile?.avatar_url) {
      downloadImage(profile.avatar_url);
    } else {
      setAvatarUrl(null);
    }
  }, [profile?.avatar_url]);

  useEffect(() => {
    if (profile?.id) {
      fetchDashboardStats(profile.id).then(setStats);
    }
  }, [profile?.id]);

  async function downloadImage(path: string) {
    try {
      if (path.startsWith("http")) {
        setAvatarUrl(path);
        return;
      }
      const { data, error } = await supabase.storage
        .from("profile-photos")
        .download(path);
      if (error) {
        throw error;
      }
      const url = URL.createObjectURL(data);
      setAvatarUrl(url);
    } catch (error) {
      if (path) {
        setAvatarUrl(path);
      }
    }
  }

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1).replace(/\.0$/, "")}K`;
    }
    return value.toString();
  };

  const fetchDashboardStats = async (userId: string) => {
    const { data, error } = await supabase
      .from("quotes")
      .select("status, profit_amount")
      .eq("user_id", userId);
    if (error) {
      console.error("Error fetching dashboard stats:", error);
      return {
        total_projects: 0,
        completed_projects: 0,
        total_revenue: 0,
        completionRate: 0,
      };
    }
    const total_projects = data.length;
    const completed_projects = data.filter(
      (q) => q.status === "completed",
    ).length;
    const total_revenue = data.reduce(
      (sum, q) => sum + (q.profit_amount || 0),
      0,
    );
    const completionRate =
      total_projects > 0 ? (completed_projects / total_projects) * 100 : 0;
    return {
      total_projects,
      completed_projects,
      total_revenue,
      completionRate,
    };
  };

  if (!user) {
    return null;
  }

  // Show loader while profile is loading
  if (!profile) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#08090b] flex items-center justify-center">
        <div className="text-center">
          <Loader className="animate-spin h-8 w-8 mx-auto" />
          <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Loading Profile...
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Please wait while we load your profile.
          </p>
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    try {
      setSaving(true);
      try {
        await updateProfile({
          name: formData.name,
          username: formData.username || null,
          phone: formData.phone || null,
          company: formData.company || null,
          country: formData.country || null,
          location: formData.location || null,
        });
      } catch (error) {
        // Fallback for databases where the username/country migration
        // has not been applied yet - save the legacy fields instead.
        console.warn("Retrying profile save without new columns:", error);
        await updateProfile({
          name: formData.name,
          phone: formData.phone || null,
          company: formData.company || null,
          location: formData.location || null,
        });
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (url: string) => {
    try {
      await updateProfile({ avatar_url: url });
      setFormData((prev) => ({ ...prev, avatar_url: url }));
      setShowAvatarUpload(false);
    } catch (error) {
      console.error("Error updating avatar:", error);
    }
  };

  const projectCompletionRate =
    stats.total_projects > 0
      ? (stats.completed_projects / stats.total_projects) * 100
      : 0;

  const field = (key: keyof typeof formData) => ({
    value: isEditing ? formData[key] : (profile[key] as string) || "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setFormData((prev) => ({ ...prev, [key]: e.target.value })),
    disabled: !isEditing,
  });

  return (
    <div className="min-h-screen bg-white dark:bg-[#08090b]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-8">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <span className="text-gray-400 dark:text-white/40 text-[10px] font-bold uppercase tracking-[2px]">
              Account
            </span>
            <h2 className="mt-1 text-2xl tracking-tight text-gray-900 dark:text-white">
              Profile
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Manage your account and subscription
            </p>
          </div>
          <Button
            onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
            disabled={saving}
            className="rounded-full px-6 bg-[hsl(217,46%,20%)] hover:bg-[hsl(217,46%,25%)] text-white"
          >
            {isEditing ? (
              <Save className="w-4 h-4 mr-2" />
            ) : (
              <Edit className="w-4 h-4 mr-2" />
            )}
            {saving ? "Saving..." : isEditing ? "Save" : "Edit Profile"}
          </Button>
        </div>

        {showAvatarUpload && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <ProfilePictureUpload
              currentAvatarUrl={avatarUrl || undefined}
              onUploadComplete={handleAvatarUpload}
              onCancel={() => setShowAvatarUpload(false)}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] p-4 rounded-none">
              <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <User className="w-5 h-5 text-blue-600" />
                Personal Information
              </h3>
              <div className="space-y-6">
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={avatarUrl || undefined} />
                      <AvatarFallback className="text-2xl">
                        <User className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                      </AvatarFallback>
                    </Avatar>
                    <Button
                      size="icon"
                      onClick={() => setShowAvatarUpload(true)}
                      className="absolute bottom-0 right-0 rounded-full h-8 w-8 bg-[hsl(217,46%,20%)] hover:bg-[hsl(217,46%,25%)] text-white"
                    >
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={() => setShowAvatarUpload(true)}
                    className="mt-2 px-0 text-[hsl(217,46%,20%)] dark:text-white hover:bg-transparent hover:underline"
                  >
                    Update profile photo
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      {...field("name")}
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      {...field("username")}
                      placeholder="johndoe"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      disabled
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      {...field("phone")}
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="company">Company Name</Label>
                    <Input
                      id="company"
                      {...field("company")}
                      placeholder="Enter your company name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="country">Country</Label>
                    <Select
                      value={formData.country || profile.country || ""}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, country: value }))
                      }
                      disabled={!isEditing}
                    >
                      <SelectTrigger id="country">
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        {COUNTRIES.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="location">City / Town</Label>
                    <Input
                      id="location"
                      {...field("location")}
                      placeholder="Enter your city or town"
                    />
                  </div>
                </div>
              </div>
            </div>

            {stats.total_projects > 0 && (
              <div className="border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] p-4 rounded-none">
                <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                  Statistics
                </h3>
                <div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="text-center">
                      <p className="text-xl md:text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {stats.total_projects}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Total Projects
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl md:text-2xl font-bold text-green-600 dark:text-green-400">
                        {stats.completed_projects}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Completed
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl md:text-2xl font-bold text-purple-600 dark:text-purple-400">
                        {Math.round(stats.completionRate)}%
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Success Rate
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                        KSh {formatCurrency(stats.total_revenue)}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Total Revenue
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2 text-gray-700 dark:text-gray-300">
                      <span>Project Completion Rate</span>
                      <span>{Math.round(projectCompletionRate)}%</span>
                    </div>

                    <div className="w-full bg-gray-100 dark:bg-white/10 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          projectCompletionRate >= 75
                            ? "bg-green-500"
                            : projectCompletionRate >= 50
                              ? "bg-blue-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${projectCompletionRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] p-4 rounded-none">
              <h3 className="text-lg font-semibold tracking-tight text-[hsl(217,46%,20%)] dark:text-white text-center mb-4">
                Pricing
              </h3>
              <div className="space-y-4 text-center">
                <div>
                  <p className="text-4xl font-bold mb-2 text-green-600 dark:text-green-400">200 KSH</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    per quote - one-time payment unlocking BOQ generation,
                    progress tracking, and exports.
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-semibold">What you get:</h4>
                  <ul className="space-y-2 text-left">
                    {[
                      "Quote details & progress tracking",
                      "BOQ generation (PDF, Excel, Word)",
                      "Edit quote information",
                      "Material schedules & exports",
                      "No subscription required",
                    ].map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400 mr-3 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#10151c] p-4 rounded-none">
              <h3 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <Calendar className="w-5 h-5 text-purple-600" />
                Account Info
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Member since:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(profile.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Last updated:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {new Date(profile.updated_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">
                    Account type:
                  </span>
                  <span className="text-gray-900 dark:text-white">
                    {profile.is_admin ? "Administrator" : "User"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
