import { NavLink, Route, Routes, useNavigate, Navigate } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { setAccessToken } from "@/lib/api";
import {
  LayoutDashboard,
  User as UserIcon,
  Link as LinkIcon,
  Gamepad2,
  CalendarDays,
  ShoppingBag,
  Store,
  Mail,
  Settings as SettingsIcon,
  LogOut,
  Wand2,
} from "lucide-react";
import { Dashboard } from "@/components/admin/Dashboard";
import { ProfileTab } from "@/components/admin/ProfileTab";
import { LinksTab } from "@/components/admin/LinksTab";
import { GamesTab } from "@/components/admin/GamesTab";
import { ScheduleTab } from "@/components/admin/ScheduleTab";
import { ProductsTab } from "@/components/admin/ProductsTab";
import { ShopTab } from "@/components/admin/ShopTab";
import { SubscribersTab } from "@/components/admin/SubscribersTab";
import { SettingsTab } from "@/components/admin/SettingsTab";
import { MerchTab } from "@/components/admin/MerchTab";
import { GraphicsBuilderTab } from "@/components/admin/GraphicsBuilderTab";

const tabs = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/profile", label: "Profile", icon: UserIcon },
  { to: "/admin/links", label: "Links", icon: LinkIcon },
  { to: "/admin/games", label: "Games", icon: Gamepad2 },
  { to: "/admin/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/admin/products", label: "Merch", icon: ShoppingBag },
  { to: "/admin/builder", label: "Builder", icon: Wand2 },
  { to: "/admin/shop", label: "Shop", icon: Store },
  { to: "/admin/subscribers", label: "Subscribers", icon: Mail },
  { to: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export function AdminLayout() {
  const nav = useNavigate();
  function logout() {
    setAccessToken(null);
    sessionStorage.removeItem("cf_refresh_token");
    nav("/admin/login");
  }
  return (
    <div className="min-h-screen flex bg-base">
      <aside className="w-64 shrink-0 border-r border-edge bg-[#080808] flex flex-col">
        <div className="p-5 border-b border-edge flex items-center gap-3">
          <Logo size={36} />
          <div className="font-display text-xs tracking-[.18em] uppercase">
            <span className="text-white">Crazy</span><span className="text-toxic">Fisher</span>
            <div className="text-[9px] text-white/40 tracking-[.3em]">Admin</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded text-sm font-display uppercase tracking-wider transition-colors ${
                  isActive
                    ? "bg-toxic/10 text-toxic border border-toxic/30"
                    : "text-white/70 hover:text-white hover:bg-white/5 border border-transparent"
                }`
              }
            >
              <t.icon className="w-4 h-4" />
              {t.label}
            </NavLink>
          ))}
        </nav>
        <button
          onClick={logout}
          className="m-3 px-3 py-2 rounded text-sm font-display uppercase tracking-wider flex items-center gap-3 text-white/70 hover:text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
        <a href="/" className="m-3 mt-0 text-[10px] text-white/40 hover:text-toxic uppercase tracking-[.25em] font-display">
          ← View public site
        </a>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="profile" element={<ProfileTab />} />
          <Route path="links" element={<LinksTab />} />
          <Route path="games" element={<GamesTab />} />
          <Route path="schedule" element={<ScheduleTab />} />
          <Route path="products" element={<ProductsTab />} />
          <Route path="shop" element={<ShopTab />} />
          <Route path="merch" element={<MerchTab />} />
          <Route path="builder" element={<GraphicsBuilderTab />} />
          <Route path="subscribers" element={<SubscribersTab />} />
          <Route path="settings" element={<SettingsTab />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}
