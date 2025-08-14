
"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useActivity } from "@/hooks/use-activity";
import { useAuth } from "@/hooks/use-auth";
import { useMarketplace } from "@/hooks/use-marketplace";
import type { PhysicalAd } from "@/hooks/use-marketplace";
import { PlusCircle, Trash2, Upload, Pencil, Ban, Loader2 } from "lucide-react";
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

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const listingSchema = z.object({
    title: z.string().min(1, "Title is required"),
    location: z.string().min(1, "Location is required"),
    type: z.string().min(1, "Type is required"),
    price: z.coerce.number().positive("Price must be a positive number"),
    priceUnit: z.string().min(1, "Price unit (e.g., month, week) is required"),
    image: z
        .any()
        .refine((files) => files?.length == 1, "Image is required.")
        .refine((files) => files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
        .refine(
          (files) => ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
          ".jpg, .jpeg, .png and .webp files are accepted."
        )
        // Make image optional for editing
        .or(z.string().url("Invalid image URL").optional())
});

type ListingFormData = z.infer<typeof listingSchema>;


export default function MarketplacePage() {
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<PhysicalAd | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const { toast } = useToast();
  const { logActivity, addInvoice, removeInvoice } = useActivity();
  const { user, role, loading: authLoading } = useAuth();
  const { ads, addAd, removeAd, bookAd, cancelBooking, updateAd, isLoaded } = useMarketplace();
  const isPublisher = role === 'publisher';

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
  });

  const imageFile = watch("image");

  useEffect(() => {
    if (imageFile && typeof imageFile !== 'string' && imageFile.length > 0) {
      const file = imageFile[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else if (typeof imageFile === 'string') {
      setImagePreview(imageFile);
    } else {
      setImagePreview(null);
    }
  }, [imageFile]);


  const handleBooking = async (adId: number) => {
    if (!user) return;
    setBookingId(adId);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const bookedAd = bookAd(adId, user.uid);
    
    if (bookedAd) {
      addInvoice({
        campaign: bookedAd.title,
        amount: bookedAd.price,
        status: "Pending",
        advertiserId: user.uid,
        publisherId: bookedAd.publisherId,
      });
      toast({
        title: "Booking Successful!",
        description: `You've booked the ad space for ${bookedAd.title}. An invoice has been generated.`,
        variant: 'success',
      });
      logActivity({
        type: 'purchase',
        description: `Booked physical ad space: <span class="font-semibold">${bookedAd.title}</span>.`
      }, user.uid);
    } else {
         toast({
            title: "Booking Failed",
            description: "The ad space could not be booked. It might no longer be available.",
            variant: "destructive"
        })
    }
    setBookingId(null);
  };
  
  const handleCancelBooking = (adId: number) => {
    if (!user) return;
    const adToCancel = ads.find(ad => ad.id === adId);
    if (!adToCancel) return;
    
    if(cancelBooking(adId)) {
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
  }

  const handleFormSubmit: SubmitHandler<ListingFormData> = (data) => {
    if (!user) return;
     if (!imagePreview) {
        toast({
            title: "Image Error",
            description: "Could not process the image preview.",
            variant: "destructive",
        });
        return;
    }
    
    if (editingAd) {
      updateAd(editingAd.id, {
        ...editingAd,
        ...data,
        imageUrl: imagePreview,
      });
      logActivity({
        type: 'default',
        description: `Updated physical ad listing: <span class="font-semibold">${data.title}</span>.`
      }, user.uid);
      toast({
        title: "Listing Updated!",
        description: "Your ad space has been successfully updated.",
        variant: 'success'
      });
    } else {
        addAd({
        title: data.title,
        location: data.location,
        type: data.type,
        price: data.price,
        priceUnit: data.priceUnit,
        imageUrl: imagePreview,
        aiHint: `${data.type.toLowerCase()} ad`,
        tags: [], // Tags can be extended later
      });
      logActivity({
          type: 'default',
          description: `Created new physical ad listing: <span class="font-semibold">${data.title}</span>.`
      }, user.uid);
      toast({
          title: "Listing Created!",
          description: "Your new ad space is now live in the marketplace.",
          variant: 'success'
      });
    }
    
    closeFormDialog();
  };
  
  const handleRemoveListing = (adId: number) => {
     if (!user) return;
     const adToRemove = ads.find(ad => ad.id === adId);
     if (!adToRemove) return;

     removeAd(adId);
     logActivity({
        type: 'default',
        description: `Removed physical ad listing: <span class="font-semibold">${adToRemove.title}</span>.`
     }, user.uid);
     toast({
        title: "Listing Removed",
        description: `The ad space "${adToRemove.title}" has been taken down.`,
     });
  }

  const openFormDialog = (ad: PhysicalAd | null = null) => {
    if (ad) {
      setEditingAd(ad);
      setValue('title', ad.title);
      setValue('location', ad.location);
      setValue('type', ad.type);
      setValue('price', ad.price);
      setValue('priceUnit', ad.priceUnit);
      setValue('image', ad.imageUrl);
      setImagePreview(ad.imageUrl);
    } else {
      setEditingAd(null);
      reset({ title: '', location: '', type: '', price: 0, priceUnit: '', image: undefined });
      setImagePreview(null);
    }
    setIsFormDialogOpen(true);
  }

  const closeFormDialog = () => {
    setIsFormDialogOpen(false);
    setEditingAd(null);
    reset();
    setImagePreview(null);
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
            {isPublisher ? "My Physical Ad Listings" : "Physical Ad Marketplace"}
          </h1>
          <p className="text-muted-foreground">
            {isPublisher 
              ? "Manage your physical ad spaces available for booking."
              : "Browse and book prime physical ad locations like billboards, rooftops, and transit spaces."
            }
          </p>
        </div>
        {isPublisher && (
            <Button onClick={() => openFormDialog()}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Listing
            </Button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {userAds.map((ad) => (
          <Card key={ad.id} className="flex flex-col overflow-hidden rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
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
              <div className="flex flex-wrap gap-2">
                {ad.tags.map(tag => <Badge key={tag} variant="outline">{tag}</Badge>)}
              </div>
            </CardContent>
            <CardFooter className="p-4 flex justify-between items-center bg-muted/50">
              <p className="text-lg font-bold text-foreground">
                ₹{ad.price.toLocaleString()}<span className="text-sm font-normal text-muted-foreground">/{ad.priceUnit}</span>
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
                                This action cannot be undone. This will permanently remove the "{ad.title}" listing from the marketplace.
                            </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleRemoveListing(ad.id)}>
                                Continue
                            </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                </div>
               ) : ad.bookedBy === user?.uid ? (
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleCancelBooking(ad.id)}
                    >
                        <Ban className="mr-2 h-4 w-4" />
                        Cancel Booking
                    </Button>
               ) : (
                <Button
                  size="sm"
                  onClick={() => handleBooking(ad.id)}
                  disabled={bookingId === ad.id || ad.status === 'Booked'}
                >
                  {bookingId === ad.id ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Booking...
                    </>
                  ) : ad.status === 'Booked' ? 'Booked' : "Book Now"}
                </Button>
               )}
            </CardFooter>
          </Card>
        ))}
      </div>

       {/* Create/Edit Dialog */}
      <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
          <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                  <DialogTitle>{editingAd ? 'Edit Listing' : 'Create New Ad Listing'}</DialogTitle>
                  <DialogDescription>
                      {editingAd ? 'Update the details of your ad space.' : 'Fill in the details of the ad space you want to list.'}
                  </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(handleFormSubmit)} className="grid gap-4 py-4">
                  <div className="space-y-1">
                      <Label htmlFor="title">Title</Label>
                      <Input id="title" {...register("title")} />
                      {errors.title && <p className="text-destructive text-sm">{errors.title.message}</p>}
                  </div>
                  <div className="space-y-1">
                      <Label htmlFor="location">Location</Label>
                      <Input id="location" {...register("location")} placeholder="e.g., Adyar, Chennai" />
                      {errors.location && <p className="text-destructive text-sm">{errors.location.message}</p>}
                  </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                          <Label htmlFor="type">Type</Label>
                          <Input id="type" {...register("type")} placeholder="e.g., Billboard" />
                          {errors.type && <p className="text-destructive text-sm">{errors.type.message}</p>}
                      </div>
                      <div className="space-y-1">
                          <Label htmlFor="price">Price (₹)</Label>
                          <Input id="price" type="number" {...register("price")} />
                          {errors.price && <p className="text-destructive text-sm">{errors.price.message}</p>}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="priceUnit">Price Unit</Label>
                      <Input id="priceUnit" {...register("priceUnit")} placeholder="e.g., month, week" />
                      {errors.priceUnit && <p className="text-destructive text-sm">{errors.priceUnit.message}</p>}
                  </div>
                  <div className="space-y-1">
                      <Label>{editingAd ? 'Change Image' : 'Image'}</Label>
                      <Input type="file" id="image-upload" {...register("image")} className="hidden" />
                      <Button type="button" variant="outline" onClick={() => document.getElementById('image-upload')?.click()}>
                          <Upload className="mr-2 h-4 w-4"/>
                          Upload Image
                      </Button>
                      {imagePreview && (
                          <div className="mt-2 relative w-full aspect-video rounded-md overflow-hidden">
                                <Image src={imagePreview} alt="Image preview" fill objectFit="cover" />
                          </div>
                      )}
                      {errors.image && <p className="text-destructive text-sm">{errors.image.message as string}</p>}
                  </div>
                  <DialogFooter>
                      <Button type="button" variant="ghost" onClick={closeFormDialog}>Cancel</Button>
                      <Button type="submit">{editingAd ? 'Save Changes' : 'Create Listing'}</Button>
                  </DialogFooter>
              </form>
          </DialogContent>
      </Dialog>
    </div>
  );
}
