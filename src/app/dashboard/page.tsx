
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ShieldCheck, Activity, PlusCircle, FileText, Briefcase, HandCoins, Landmark } from "lucide-react";
import Link from 'next/link';
import { useActivity } from "@/hooks/use-activity";
import { useCampaigns } from "@/hooks/use-campaigns";
import { useAuth } from "@/hooks/use-auth";
import { useMarketplace } from "@/hooks/use-marketplace";
import { useDigitalAds } from "@/hooks/use-digital-ads";

function RupeeIcon(props: React.ComponentProps<"svg">) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M6 3h12" />
            <path d="M6 8h12" />
            <path d="m6 13 8.5 8" />
            <path d="M9 13h6" />
        </svg>
    )
}

const iconMap: { [key: string]: React.ElementType } = {
  login: RupeeIcon,
  invoice: FileText,
  purchase: ShieldCheck,
  default: Activity,
};

const colorMap: { [key: string]: string } = {
    login: 'text-green-500',
    invoice: 'text-blue-500',
    purchase: 'text-accent',
    default: 'text-foreground',
}


export default function DashboardPage() {
  const { activities, invoices } = useActivity();
  const { campaigns } = useCampaigns();
  const { user, role } = useAuth();
  const { ads: physicalAds } = useMarketplace();
  const { ads: digitalAds } = useDigitalAds();

  const isPublisher = role === 'publisher';

  const totalSpend = invoices
    .filter(invoice => invoice.status === 'Paid' && invoice.advertiserId === user?.uid)
    .reduce((sum, invoice) => sum + invoice.amount, 0);
  
  const totalRevenue = invoices
    .filter(invoice => invoice.status === 'Paid' && invoice.publisherId === user?.uid)
    .reduce((sum, invoice) => sum + invoice.amount, 0);

  const activeCampaigns = campaigns.filter(c => c.status === 'Active').length;
  
  const adSpacesSecured = physicalAds.filter(ad => ad.bookedBy === user?.uid).length + digitalAds.filter(ad => ad.purchasedBy === user?.uid).length;

  const totalListings = isPublisher ? 
    physicalAds.filter(ad => ad.publisherId === user?.uid).length + digitalAds.filter(ad => ad.publisherId === user?.uid).length 
    : 0;
  
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          {role && <p className="text-muted-foreground">You are logged in as a {role.charAt(0).toUpperCase() + role.slice(1)}.</p>}
        </div>
        {!isPublisher && (
            <Button asChild>
                <Link href="/dashboard/campaigns">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Campaign
                </Link>
            </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {isPublisher ? (
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                    Total Revenue
                    </CardTitle>
                    <RupeeIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                    From all paid invoices
                    </p>
                </CardContent>
            </Card>
        ) : (
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                    Total Spend
                    </CardTitle>
                    <HandCoins className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">₹{totalSpend.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                    Total amount from paid invoices
                    </p>
                </CardContent>
            </Card>
        )}
        
        {isPublisher ? (
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
                    <Landmark className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalListings}</div>
                    <p className="text-xs text-muted-foreground">
                    Your physical & digital ad spaces
                    </p>
                </CardContent>
            </Card>
        ) : (
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                    Total Campaigns
                    </CardTitle>
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">+{campaigns.length}</div>
                    <p className="text-xs text-muted-foreground">
                    {activeCampaigns} currently active
                    </p>
                </CardContent>
            </Card>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Ad Spaces</CardTitle>
            <ShieldCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{physicalAds.filter(ad => ad.status === 'Available').length + digitalAds.filter(ad => ad.status === 'Available').length}</div>
            <p className="text-xs text-muted-foreground">
              Across the entire marketplace
            </p>
          </CardContent>
        </Card>

        {isPublisher ? (
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ad Spaces Sold</CardTitle>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">+{physicalAds.filter(ad => ad.publisherId === user?.uid && ad.bookedBy).length + digitalAds.filter(ad => ad.publisherId === user?.uid && ad.purchasedBy).length}</div>
                    <p className="text-xs text-muted-foreground">
                    Across all your listings
                    </p>
                </CardContent>
            </Card>
        ): (
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ad Spaces Secured</CardTitle>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">+{adSpacesSecured}</div>
                    <p className="text-xs text-muted-foreground">
                    Across all your campaigns
                    </p>
                </CardContent>
            </Card>
        )}
      </div>
      
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
             <CardDescription>An overview of recent account events.</CardDescription>
          </CardHeader>
          <CardContent>
            {activities.length > 0 ? (
                 <ul className="space-y-4">
                    {activities.map((activity) => {
                         const Icon = iconMap[activity.type] ?? iconMap.default;
                         const iconColor = colorMap[activity.type] ?? colorMap.default;
                        return (
                            <li key={activity.id} className="flex items-center gap-4">
                                <div className="p-2 bg-secondary rounded-full">
                                    <Icon className={`w-5 h-5 ${iconColor}`} />
                                </div>
                                <div>
                                    <p dangerouslySetInnerHTML={{ __html: activity.description }}></p>
                                    <p className="text-sm text-muted-foreground">{new Date(activity.timestamp).toLocaleString()}</p>
                                </div>
                            </li>
                        )
                    })}
                 </ul>
            ) : (
                <div className="text-center py-10 border-2 border-dashed rounded-lg">
                    <Activity className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">No recent activity</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Your recent actions will appear here.</p>
                </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
             {isPublisher ? (
                <Button variant="outline" className="w-full justify-start group" asChild>
                    <Link href="/dashboard/marketplace">
                        Manage Physical Listings
                        <ArrowUpRight className="w-4 h-4 ml-auto transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Link>
                </Button>
             ) : (
                <Button variant="outline" className="w-full justify-start group" asChild>
                    <Link href="/dashboard/campaigns">
                        Manage Your Campaigns
                        <ArrowUpRight className="w-4 h-4 ml-auto transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Link>
                </Button>
            )}
            <Button variant="outline" className="w-full justify-start group" asChild>
                <Link href={isPublisher ? "/dashboard/digital-ads" : "/dashboard/marketplace"}>
                    {isPublisher ? "Manage Digital Listings" : "Browse Physical Ad Spaces"}
                    <ArrowUpRight className="w-4 h-4 ml-auto transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start group" asChild>
                <Link href={isPublisher ? "/dashboard/invoices" : "/dashboard/digital-ads"}>
                    {isPublisher ? "View Invoices" : "Purchase Digital Ad Slots"}
                    <ArrowUpRight className="w-4 h-4 ml-auto transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </Link>
            </Button>
            {!isPublisher && (
                <Button variant="outline" className="w-full justify-start group" asChild>
                    <Link href="/dashboard/ai-optimizer">
                        Optimize Your Campaign with AI
                        <ArrowUpRight className="w-4 h-4 ml-auto transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Link>
                </Button>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  );

    
