
"use client";

import { useState, useEffect, useRef } from "react";
import { auth } from "@/lib/firebase";
import { updateProfile, User } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { useActivity } from "@/hooks/use-activity";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export default function ProfilePage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [displayName, setDisplayName] = useState("");
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const { toast } = useToast();
    const { logActivity } = useActivity();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((currentUser) => {
            setUser(currentUser);
            if (currentUser) {
                setDisplayName(getName(currentUser.displayName));
                setAvatarPreview(currentUser.photoURL);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);
    
    const getRole = (displayName: string | null | undefined) => {
      if (!displayName) return null;
      const parts = displayName.split('__');
      return parts.length > 1 ? parts[parts.length - 1].charAt(0).toUpperCase() + parts[parts.length - 1].slice(1) : null;
    }

    const getName = (displayName: string | null | undefined) => {
        if (!displayName) return "User";
        return displayName.split('__')[0];
    }
    
    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            toast({ title: "Error", description: "Image file is too large. Maximum size is 5MB.", variant: "destructive" });
            return;
        }
        if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
            toast({ title: "Error", description: "Invalid file type. Please select a JPG, PNG, or WEBP image.", variant: "destructive" });
            return;
        }
        
        setAvatarFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleUpdateProfile = async () => {
        if (!user) return;
        setIsSaving(true);
        
        let photoURL = user.photoURL;

        if (avatarFile) {
            // In a real app, you'd upload this to a service like Firebase Storage
            // and get a URL. For this demo, we'll use the Data URL as the photoURL.
            photoURL = avatarPreview;
        }
        
        const currentRole = getRole(user.displayName);
        const newDisplayName = currentRole ? `${displayName}__${currentRole.toLowerCase()}` : displayName;

        try {
            await updateProfile(user, {
                displayName: newDisplayName,
                photoURL: photoURL
            });
            logActivity({ type: 'default', description: 'Your profile has been updated.'}, user.uid);
            toast({ title: "Success", description: "Profile updated successfully!", variant: "success" });
        } catch (error: any) {
            toast({ title: "Error", description: `Failed to update profile: ${error.message}`, variant: "destructive" });
        } finally {
            setIsSaving(false);
            // Refresh user state if needed, though onAuthStateChanged should handle it
            // setUser({ ...user }); 
        }
    };


    const userRole = getRole(user?.displayName);
    const displayEmail = user?.email ?? "No email provided";
    const avatarFallback = displayName.split(' ').map(n => n[0]).join('') || 'U';

    if (loading) {
        return (
            <div className="space-y-6">
                 <h1 className="text-3xl font-bold">Profile</h1>
                 <Card>
                    <CardHeader>
                        <Skeleton className="h-7 w-32" />
                        <Skeleton className="h-5 w-72" />
                    </CardHeader>
                    <CardContent className="space-y-8">
                        <div className="flex items-center gap-6">
                            <Skeleton className="h-32 w-32 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-8 w-48" />
                                <Skeleton className="h-5 w-64" />
                                <Skeleton className="h-9 w-28 mt-2" />
                            </div>
                        </div>
                    </CardContent>
                 </Card>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Profile</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Your Details</CardTitle>
                    <CardDescription>View and manage your account information.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                     {user ? (
                        <>
                            <div className="flex items-start gap-6">
                                <Avatar className="h-32 w-32">
                                    <AvatarImage src={avatarPreview ?? undefined} alt={displayName} data-ai-hint="person portrait" />
                                    <AvatarFallback>{avatarFallback}</AvatarFallback>
                                </Avatar>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-4">
                                        <h2 className="text-2xl font-semibold">{displayName}</h2>
                                        {userRole && <Badge variant="secondary" className="text-base">{userRole}</Badge>}
                                    </div>
                                    <p className="text-muted-foreground">{displayEmail}</p>
                                    <input type="file" ref={avatarInputRef} onChange={handleAvatarChange} accept={ACCEPTED_IMAGE_TYPES.join(",")} style={{ display: 'none' }} />
                                    <Button variant="outline" size="sm" className="mt-2" onClick={() => avatarInputRef.current?.click()}>Change Avatar</Button>
                                </div>
                            </div>
                            <Separator />
                            <div className="grid gap-6 md:grid-cols-2">
                                 <div className="space-y-2">
                                    <Label htmlFor="name">Full Name</Label>
                                    <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} disabled={isSaving} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">Email Address</Label>
                                    <Input id="email" type="email" value={user.email ?? ''} disabled />
                                </div>
                            </div>
                        </>
                    ) : (
                        <p>No user is signed in.</p>
                    )}
                </CardContent>
                {user && (
                    <CardFooter className="border-t px-6 py-4">
                         <Button onClick={handleUpdateProfile} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Update Profile
                        </Button>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
