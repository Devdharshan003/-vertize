
"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { CheckCircle, Clock, XCircle, ShoppingCart, PlusCircle, Trash2, Pencil, Ban, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useActivity } from "@/hooks/use-activity";
import { useAuth } from "@/hooks/use-auth";
import { useDigitalAds } from "@/hooks/use-digital-ads";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { DigitalAd } from "@/hooks/use-digital-ads";


const adSlotSchema = z.object({
  platform: z.string().min(1, "Platform name is required"),
  audience: z.string().min(1, "Audience description is required"),
  type: z.string().min(1, "Ad type is required"),
  placement: z.string().min(1, "Placement is required"),
  cpm: z.coerce.number().positive("CPM must be a positive number"),
});
type AdSlotFormData = z.infer<typeof adSlotSchema>;


const StatusIndicator = ({ status }: { status: import('@/hooks/use-digital-ads').AdStatus }) => {
  const statusConfig = {
    Available: {
      icon: <CheckCircle className="text-green-500" />,
      text: "Available",
      className: "text-green-500",
    },
    "Limited Slots": {
      icon: <Clock className="text-yellow-500" />,
      text: "Limited Slots",
      className: "text-yellow-500",
    },
    Unavailable: {
      icon: <XCircle className="text-red-500" />,
      text: "Unavailable",
      className: "text-red-500",
    },
    Purchased: {
      icon: <CheckCircle className="text-blue-500" />,
      text: "Purchased",
      className: "text-blue-500",
    },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2">
      {config.icon}
      <span className={`font-medium ${config.className}`}>{config.text}</span>
    </div>
  );
};

export default function DigitalAdsPage() {
  const [purchasingId, setPurchasingId] = useState<number | null>(null);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<DigitalAd | null>(null);

  const { toast } = useToast();
  const { logActivity, addInvoice, removeInvoice } = useActivity();
  const { user, role, loading: authLoading } = useAuth();
  const { ads, addAd, removeAd, purchaseAd, cancelPurchase, updateAd, isLoaded } = useDigitalAds();
  const isPublisher = role === "publisher";

   const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<AdSlotFormData>({
    resolver: zodResolver(adSlotSchema),
  });

  const handlePurchase = async (adId: number) => {
    if (!user) return;
    setPurchasingId(adId);

    const purchasedAd = purchaseAd(adId, user.uid);

    if (purchasedAd) {
      addInvoice({
        campaign: `${purchasedAd.type} on ${purchasedAd.platform}`,
        amount: purchasedAd.cpm,
        status: "Pending",
        advertiserId: user.uid,
        publisherId: purchasedAd.publisherId
      });
      toast({
        title: "Purchase Successful!",
        description: `You've purchased the ad slot for ${purchasedAd.platform}. An invoice has been generated.`,
        variant: 'success',
      });
      logActivity({
        type: 'purchase',
        description: `Purchased <span class="font-semibold">${purchasedAd.type}</span> on <span class="font-semibold">${purchasedAd.platform}</span>.`
      }, user.uid);
    } else {
        toast({
            title: "Purchase Failed",
            description: "The ad slot could not be purchased. It might no longer be available.",
            variant: "destructive"
        })
    }
    
    setPurchasingId(null);
  };
  
  const handleCancelPurchase = (adId: number) => {
    if (!user) return;
    const adToCancel = ads.find(ad => ad.id === adId);
    if (!adToCancel) return;
    
    cancelPurchase(adId);
    removeInvoice(`${adToCancel.type} on ${adToCancel.platform}`, user.uid);

    toast({
        title: "Purchase Canceled",
        description: `Your purchase of "${adToCancel.type} on ${adToCancel.platform}" has been canceled.`,
    });
    logActivity({
        type: 'default',
        description: `Canceled purchase of <span class="font-semibold">${adToCancel.type}</span> on <span class="font-semibold">${adToCancel.platform}</span>.`
    }, user.uid);
  }


  const handleFormSubmit: SubmitHandler<AdSlotFormData> = (data) => {
    if (!user) return;
    if(editingAd) {
        updateAd(editingAd.id, {
            ...editingAd,
            ...data
        });
        logActivity({
            type: 'default',
            description: `Updated digital ad slot: <span class="font-semibold">${data.type} on ${data.platform}</span>.`
        }, user.uid);
        toast({
            title: "Ad Slot Updated!",
            description: "Your digital ad slot has been successfully updated.",
            variant: 'success'
        });
    } else {
        addAd({
            platform: data.platform,
            platformIcon: "https://placehold.co/40x40.png",
            aiHint: "custom logo",
            type: data.type,
            placement: data.placement,
            cpm: data.cpm,
            audience: data.audience,
        });
        logActivity({
            type: 'default',
            description: `Created new digital ad slot: <span class="font-semibold">${data.type} on ${data.platform}</span>.`
        }, user.uid);
        toast({
            title: "Ad Slot Created!",
            description: "Your new digital ad slot is now live.",
            variant: 'success'
        });
    }
    
    closeFormDialog();
  };

  const handleRemoveAdSlot = (adId: number) => {
     if (!user) return;
     const adToRemove = ads.find(ad => ad.id === adId);
     if (!adToRemove) return;

     removeAd(adId);
     logActivity({
        type: 'default',
        description: `Removed digital ad slot: <span class="font-semibold">${adToRemove.type} on ${adToRemove.platform}</span>.`
     }, user.uid);
     toast({
        title: "Ad Slot Removed",
        description: `The ad slot "${adToRemove.platform}" has been removed.`,
     });
  }

  const openFormDialog = (ad: DigitalAd | null = null) => {
    if(ad) {
        setEditingAd(ad);
        setValue('platform', ad.platform);
        setValue('audience', ad.audience);
        setValue('type', ad.type);
        setValue('placement', ad.placement);
        setValue('cpm', ad.cpm);
    } else {
        setEditingAd(null);
        reset({ platform: '', audience: '', type: '', placement: '', cpm: 0 });
    }
    setIsFormDialogOpen(true);
  }

  const closeFormDialog = () => {
    setIsFormDialogOpen(false);
    setEditingAd(null);
    reset();
  }

  if (!isLoaded || authLoading) {
    return null; // or a loading skeleton
  }
  
  const userAds = isPublisher ? ads.filter(ad => ad.publisherId === user?.uid) : ads;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">
            {isPublisher ? "My Digital Ad Slots" : "Digital Ad Placements"}
          </h1>
          <p className="text-muted-foreground">
            {isPublisher
              ? "Manage your digital ad slots available for purchase."
              : "Browse and secure premium ad slots across our network of digital platforms."}
          </p>
        </div>
        {isPublisher && (
            <Button onClick={() => openFormDialog()}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Slot
            </Button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userAds.map((ad) => (
          <Card key={ad.id} className="flex flex-col overflow-hidden rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300">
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
              <div>
                <p className="text-sm font-medium text-muted-foreground">Ad Type</p>
                <p className="font-semibold">{ad.type}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Placement</p>
                <p className="font-semibold">{ad.placement}</p>
              </div>
               <div>
                <p className="text-sm font-medium text-muted-foreground">Status</p>
                <StatusIndicator status={ad.status} />
              </div>
            </CardContent>
            <CardFooter className="flex justify-between items-center bg-muted/50 p-4">
              <p className="text-lg font-bold text-foreground">
                ₹{ad.cpm.toFixed(2)}
                <span className="text-sm font-normal text-muted-foreground">
                  /CPM
                </span>
              </p>
              {isPublisher ? (
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={() => openFormDialog(ad)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This action cannot be undone. This will permanently remove the "{ad.type} on {ad.platform}" slot.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleRemoveAdSlot(ad.id)}>
                                Continue
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
              ) : (
                ad.purchasedBy === user?.uid ? (
                     <Button
                        variant="destructive"
                        onClick={() => handleCancelPurchase(ad.id)}
                    >
                         <Ban className="mr-2 h-4 w-4" /> Cancel Purchase
                    </Button>
                ) : (
                    <Button
                        onClick={() => handlePurchase(ad.id)}
                        disabled={ad.status === "Unavailable" || purchasingId === ad.id || ad.status === "Purchased"}
                    >
                        {purchasingId === ad.id ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Purchasing...
                        </>
                        ) : ad.status === 'Purchased' ? (
                           "Purchased"
                        ) : (
                        <>
                            <ShoppingCart className="mr-2 h-4 w-4" /> Purchase
                        </>
                        )}
                    </Button>
                )
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
       {/* Create/Edit Dialog */}
      <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingAd ? 'Edit Ad Slot' : 'Create New Ad Slot'}</DialogTitle>
                    <DialogDescription>
                         {editingAd ? 'Update the details for your ad slot.' : 'Fill in the details to list a new digital ad slot.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(handleFormSubmit)} className="grid gap-4 py-4">
                     <div className="space-y-1">
                        <Label htmlFor="platform">Platform</Label>
                        <Input id="platform" {...register("platform")} placeholder="e.g., MyCoolWebsite.com" />
                        {errors.platform && <p className="text-destructive text-sm">{errors.platform.message}</p>}
                    </div>
                     <div className="space-y-1">
                        <Label htmlFor="audience">Audience</Label>
                        <Input id="audience" {...register("audience")} placeholder="e.g., 100K monthly visits" />
                        {errors.audience && <p className="text-destructive text-sm">{errors.audience.message}</p>}
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <Label htmlFor="type">Ad Type</Label>
                            <Input id="type" {...register("type")} placeholder="e.g., Banner Ad" />
                            {errors.type && <p className="text-destructive text-sm">{errors.type.message}</p>}
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="placement">Placement</Label>
                            <Input id="placement" {...register("placement")} placeholder="e.g., Sidebar" />
                            {errors.placement && <p className="text-destructive text-sm">{errors.placement.message}</p>}
                        </div>
                     </div>
                     <div className="space-y-1">
                        <Label htmlFor="cpm">CPM (₹)</Label>
                        <Input id="cpm" type="number" step="0.01" {...register("cpm")} />
                        {errors.cpm && <p className="text-destructive text-sm">{errors.cpm.message}</p>}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={closeFormDialog}>Cancel</Button>
                        <Button type="submit">{editingAd ? 'Save Changes' : 'Create Ad Slot'}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
      </Dialog>
    </div>
  );
}
