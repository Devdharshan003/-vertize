
"use client";

import { useMarketplace } from "@/hooks/use-marketplace";
import { useDigitalAds } from "@/hooks/use-digital-ads";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { ShoppingBag, Ban, CheckCircle, Clock, XCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useActivity } from "@/hooks/use-activity";

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const { logActivity, removeInvoice } = useActivity();
  
  const { ads: physicalAds, cancelBooking: cancelPhysical, isLoaded: marketplaceLoaded } = useMarketplace();
  const { ads: digitalAds, cancelPurchase: cancelDigital, isLoaded: digitalAdsLoaded } = useDigitalAds();

  const handleCancelPhysicalBooking = (adId: number) => {
    if (!user) return;
    const adToCancel = physicalAds.find(ad => ad.id === adId);
    if (!adToCancel) return;
    
    if(cancelPhysical(adId)) {
        removeInvoice(adToCancel.title, user.uid);
        toast({
            title: "Booking Canceled",
            description: `Your booking for "${adToCancel.title}" has been canceled.`,
        });
        logActivity({
            type: 'default',
            description: `Canceled booking for <span class="font-semibold">${adToCancel.title}</span>.`
        }, user.uid);
    }
  };
  
  const handleCancelDigitalPurchase = (adId: number) => {
    if (!user) return;
    const adToCancel = digitalAds.find(ad => ad.id === adId);
    if (!adToCancel) return;

    cancelDigital(adId);
    removeInvoice(`${adToCancel.type} on ${adToCancel.platform}`, user.uid);

    toast({
        title: "Purchase Canceled",
        description: `Your purchase of "${adToCancel.type} on ${adToCancel.platform}" has been canceled.`,
    });
    logActivity({
        type: 'default',
        description: `Canceled purchase of <span class="font-semibold">${adToCancel.type}</span> on <span class="font-semibold">${adToCancel.platform}</span>.`
    }, user.uid);
  };

  if (authLoading || !marketplaceLoaded || !digitalAdsLoaded) {
    return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
    );
  }
  
  const physicalBookings = physicalAds.filter(ad => ad.bookedBy === user?.uid);
  const digitalPurchases = digitalAds.filter(ad => ad.purchasedBy === user?.uid);

  const DigitalStatusIndicator = ({ status }: { status: import('@/hooks/use-digital-ads').AdStatus }) => {
    const statusConfig = {
      Available: { icon: <CheckCircle className="text-green-500" />, text: "Available", className: "text-green-500" },
      "Limited Slots": { icon: <Clock className="text-yellow-500" />, text: "Limited Slots", className: "text-yellow-500" },
      Unavailable: { icon: <XCircle className="text-red-500" />, text: "Unavailable", className: "text-red-500" },
      Purchased: { icon: <CheckCircle className="text-blue-500" />, text: "Purchased", className: "text-blue-500" },
    };
    const config = statusConfig[status];
    return (
      <div className="flex items-center gap-2">
        {config.icon}
        <span className={`font-medium ${config.className}`}>{config.text}</span>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><ShoppingBag /> My Bookings</h1>
        <p className="text-muted-foreground">A summary of all your physical and digital ad space purchases.</p>
      </div>

      {physicalBookings.length === 0 && digitalPurchases.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No bookings found</h3>
            <p className="mt-1 text-sm text-muted-foreground">Your booked ad spaces will appear here.</p>
        </div>
      ) : (
        <>
            {physicalBookings.length > 0 && (
                <section className="space-y-4">
                    <h2 className="text-2xl font-semibold">Physical Ad Spaces</h2>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {physicalBookings.map((ad) => (
                           <Card key={`physical-${ad.id}`} className="flex flex-col overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                                <CardHeader className="p-0">
                                <Image
                                    src={ad.imageUrl}
                                    alt={ad.title}
                                    width={600}
                                    height={400}
                                    data-ai-hint={ad.aiHint}
                                    className="object-cover w-full aspect-video"
                                />
                                </CardHeader>
                                <CardContent className="p-4 flex-grow">
                                    <Badge variant="secondary" className="mb-2">{ad.type}</Badge>
                                    <h2 className="text-xl font-semibold mb-1">{ad.title}</h2>
                                    <p className="text-muted-foreground text-sm mb-3">{ad.location}</p>
                                </CardContent>
                                <CardFooter className="p-4 flex justify-between items-center bg-muted/50">
                                    <p className="text-lg font-bold text-foreground">
                                        ₹{ad.price.toLocaleString()}<span className="text-sm font-normal text-muted-foreground">/{ad.priceUnit}</span>
                                    </p>
                                    <Button variant="destructive" size="sm" onClick={() => handleCancelPhysicalBooking(ad.id)}>
                                        <Ban className="mr-2 h-4 w-4" />
                                        Cancel Booking
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                </section>
            )}

            {digitalPurchases.length > 0 && (
                 <section className="space-y-4">
                    <h2 className="text-2xl font-semibold">Digital Ad Slots</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                       {digitalPurchases.map((ad) => (
                           <Card key={`digital-${ad.id}`} className="flex flex-col overflow-hidden rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300">
                                <CardHeader>
                                    <div className="flex items-center gap-4">
                                        <Image
                                        src={ad.platformIcon}
                                        alt={ad.platform}
                                        width={48}
                                        height={48}
                                        data-ai-hint={ad.aiHint}
                                        className="rounded-lg"
                                        />
                                        <div>
                                        <CardTitle className="text-xl">{ad.platform}</CardTitle>
                                        <CardDescription>{ad.audience}</CardDescription>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-grow space-y-4">
                                    <div><p className="text-sm font-medium text-muted-foreground">Ad Type</p><p className="font-semibold">{ad.type}</p></div>
                                    <div><p className="text-sm font-medium text-muted-foreground">Placement</p><p className="font-semibold">{ad.placement}</p></div>
                                    <div><p className="text-sm font-medium text-muted-foreground">Status</p><DigitalStatusIndicator status={ad.status} /></div>
                                </CardContent>
                                <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
                                    <p className="text-lg font-bold text-foreground">
                                        ₹{ad.cpm.toFixed(2)}<span className="text-sm font-normal text-muted-foreground">/CPM</span>
                                    </p>
                                    <Button variant="destructive" size="sm" onClick={() => handleCancelDigitalPurchase(ad.id)}>
                                        <Ban className="mr-2 h-4 w-4" />
                                        Cancel Purchase
                                    </Button>
                                </CardFooter>
                           </Card>
                       ))}
                    </div>
                </section>
            )}
        </>
      )}
    </div>
  );
}
