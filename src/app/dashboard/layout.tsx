
"use client";

import type { PropsWithChildren } from "react";
import Link from "next/link";
import {
  Home,
  Bot,
  LayoutGrid,
  Store,
  FileText,
  Briefcase,
  Settings,
  LifeBuoy,
  ShoppingBag
} from "lucide-react";
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from "@/components/ui/sidebar";
import { DashboardHeader } from "@/components/dashboard-header";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { MarketplaceProvider } from "@/hooks/use-marketplace";
import { DigitalAdsProvider } from "@/hooks/use-digital-ads";
import { CampaignsProvider } from "@/hooks/use-campaigns";

function SidebarSkeleton() {
  return (
    <div className="flex flex-col gap-2 p-2">
      <div className="flex items-center gap-2 p-2">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-6 w-24" />
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    </div>
  );
}


export default function DashboardLayout({ children }: PropsWithChildren) {
  const { role, loading } = useAuth();

  const baseLinks = [
    { href: "/dashboard", icon: <Home />, label: "Dashboard" },
  ];

  const advertiserLinks = [
    ...baseLinks,
    { href: "/dashboard/campaigns", icon: <Briefcase />, label: "Campaigns" },
    { href: "/dashboard/my-bookings", icon: <ShoppingBag />, label: "My Bookings" },
    { href: "/dashboard/marketplace", icon: <Store />, label: "Marketplace" },
    { href: "/dashboard/digital-ads", icon: <LayoutGrid />, label: "Digital Ads" },
    { href: "/dashboard/invoices", icon: <FileText />, label: "Invoices" },
    { href: "/dashboard/ai-optimizer", icon: <Bot />, label: "AI Optimizer" },
  ];

  const publisherLinks = [
      ...baseLinks,
      { href: "/dashboard/marketplace", icon: <Store />, label: "My Listings" },
      { href: "/dashboard/digital-ads", icon: <LayoutGrid />, label: "My Ad Slots" },
      { href: "/dashboard/invoices", icon: <FileText />, label: "Invoices" },
  ];
  
  const bottomLinks = [
      { href: "/dashboard/settings", icon: <Settings />, label: "Settings" },
      { href: "/dashboard/support", icon: <LifeBuoy />, label: "Support" },
  ];

  const getLinks = () => {
    switch (role) {
      case 'advertiser':
        return advertiserLinks;
      case 'publisher':
        return publisherLinks;
      default:
        return advertiserLinks; 
    }
  }

  const links = getLinks();

  return (
    <CampaignsProvider>
    <MarketplaceProvider>
    <DigitalAdsProvider>
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Link href="/dashboard" className="flex items-center gap-2 p-2">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L3 9.2V21.8L16 28L29 21.8V9.2L16 3Z" fill="currentColor" className="text-primary"/>
              <path d="M16 15L29 9.2L16 3L3 9.2L16 15Z" fill="white" fillOpacity="0.5"/>
              <path d="M21 12.5V18.5L16 21.5L11 18.5V12.5L16 9.5L21 12.5Z" fill="white"/>
            </svg>
            <h1 className="text-2xl font-bold text-foreground group-data-[collapsible=icon]:hidden">@vertize</h1>
          </Link>
        </SidebarHeader>
        <SidebarContent>
            {loading ? <SidebarSkeleton /> : (
                <SidebarMenu className="flex-grow">
                  {links.map((link) => (
                    <SidebarMenuItem key={link.href}>
                      <SidebarMenuButton asChild>
                        <Link href={link.href}>
                          {link.icon}
                          <span>{link.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
            )}
             {!loading && (
                <SidebarMenu className="mt-auto">
                    {bottomLinks.map((link) => (
                         <SidebarMenuItem key={link.href}>
                            <SidebarMenuButton asChild>
                                <Link href={link.href}>
                                    {link.icon}
                                    <span>{link.label}</span>
                                </Link>
                            </SidebarMenuButton>
                         </SidebarMenuItem>
                    ))}
                </SidebarMenu>
             )}
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <DashboardHeader />
        <main className="p-4 lg:p-6 bg-background">{children}</main>
      </SidebarInset>
    </SidebarProvider>
    </DigitalAdsProvider>
    </MarketplaceProvider>
    </CampaignsProvider>
  );
}
