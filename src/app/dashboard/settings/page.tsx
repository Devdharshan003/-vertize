
"use client"

import { useState, useEffect } from 'react';
import { useTheme } from "next-themes"
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { useActivity } from '@/hooks/use-activity';
import { updateProfile } from 'firebase/auth';
import { auth } from '@/lib/firebase';


import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Check, Moon, Sun, Loader2 } from "lucide-react"
import { Skeleton } from '@/components/ui/skeleton';

export default function SettingsPage() {
  const { setTheme, theme } = useTheme()
  const { user, name, role, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const { logActivity } = useActivity();

  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (name) {
      setDisplayName(name);
    }
  }, [name]);

  const handleSaveChanges = async () => {
    if (!user || !role) return;
    setIsSaving(true);
    try {
      await updateProfile(user, {
        displayName: `${displayName}__${role}`
      });
      logActivity({
        type: 'default',
        description: 'User profile was updated.'
      });
      toast({
        title: "Profile Updated",
        description: "Your display name has been successfully changed.",
        variant: "success",
      });
    } catch (error: any) {
       toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }
  
  if (!mounted) {
    return null
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Manage your account settings and preferences.
        </p>
      </div>
      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Customize the look and feel of the application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              onClick={() => setTheme("light")}
              className="cursor-pointer rounded-md border-2 p-4 transition-colors data-[active=true]:border-primary"
              data-active={theme === 'light'}
            >
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="light" className="flex items-center gap-2 text-lg font-semibold">
                  <Sun /> Light
                </Label>
                {theme === 'light' && <Check className="text-primary" />}
              </div>
              <div className="space-y-2 rounded-sm bg-[#ecedef] p-2 shadow-sm">
                <div className="space-y-2 rounded-md bg-white p-2 shadow-sm">
                  <div className="h-2 w-4/5 rounded-lg bg-[#ecedef]" />
                  <div className="h-2 w-full rounded-lg bg-[#ecedef]" />
                </div>
                <div className="flex items-center space-x-2 rounded-md bg-white p-2 shadow-sm">
                  <div className="h-4 w-4 rounded-full bg-[#ecedef]" />
                  <div className="h-2 w-full rounded-lg bg-[#ecedef]" />
                </div>
              </div>
            </div>

            <div
              onClick={() => setTheme("dark")}
              className="cursor-pointer rounded-md border-2 p-4 transition-colors data-[active=true]:border-primary"
              data-active={theme === 'dark'}
            >
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="dark" className="flex items-center gap-2 text-lg font-semibold">
                  <Moon /> Dark
                </Label>
                 {theme === 'dark' && <Check className="text-primary" />}
              </div>
              <div className="space-y-2 rounded-sm bg-slate-950 p-2 shadow-sm">
                <div className="space-y-2 rounded-md bg-slate-800 p-2 shadow-sm">
                  <div className="h-2 w-4/5 rounded-lg bg-slate-400" />
                  <div className="h-2 w-full rounded-lg bg-slate-400" />
                </div>
                <div className="flex items-center space-x-2 rounded-md bg-slate-800 p-2 shadow-sm">
                  <div className="h-4 w-4 rounded-full bg-slate-400" />
                  <div className="h-2 w-full rounded-lg bg-slate-400" />
                </div>
              </div>
            </div>
             <div
              onClick={() => setTheme("system")}
              className="cursor-pointer rounded-md border-2 p-4 transition-colors data-[active=true]:border-primary"
              data-active={theme === 'system'}
            >
                <div className="flex items-center justify-between mb-2">
                    <Label htmlFor="system" className="flex items-center gap-2 text-lg font-semibold">
                        System
                    </Label>
                    {theme === 'system' && <Check className="text-primary" />}
                </div>
                <p className="text-sm text-muted-foreground">Automatically adapt to your system's theme.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            Manage your public profile and account details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            {authLoading ? (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </div>
            ): (
                <>
                    <div className="space-y-2">
                        <Label htmlFor="name">Display Name</Label>
                        <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" value={user?.email ?? ''} disabled/>
                         <p className="text-xs text-muted-foreground">Your email address cannot be changed.</p>
                    </div>
                </>
            )}
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button onClick={handleSaveChanges} disabled={isSaving || authLoading}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </CardFooter>
      </Card>

       <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            Choose how you want to be notified.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <RadioGroup defaultValue="all" className="space-y-2">
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="r1" />
                    <Label htmlFor="r1">All Notifications</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="mentions" id="r2" />
                    <Label htmlFor="r2">Direct mentions and replies</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="none" id="r3" />
                    <Label htmlFor="r3">Nothing</Label>
                </div>
            </RadioGroup>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button>Save Preferences</Button>
        </CardFooter>
      </Card>
    </div>
  )
}
