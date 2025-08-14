
"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useActivity } from "@/hooks/use-activity";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(1, { message: "Password is required" }),
});

const signupSchema = z
  .object({
    name: z.string().min(1, { message: "Full name is required" }),
    email: z.string().email({ message: "Invalid email address" }),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters long" }),
    confirmPassword: z.string(),
    role: z.enum(["advertiser", "publisher"], {
      required_error: "You need to select a role.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type LoginFormValues = z.infer<typeof loginSchema>;
type SignupFormValues = z.infer<typeof signupSchema>;

export default function AuthPage() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { logActivity } = useActivity();

  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const onLoginSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      logActivity({
          type: 'login',
          description: `User <span class="font-semibold">${userCredential.user.displayName || data.email}</span> logged in.`
      }, userCredential.user.uid);
      toast({
        title: "Login Successful",
        description: "Welcome back!",
        variant: "success",
      });
      router.push("/dashboard");
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const onSignupSubmit = async (data: SignupFormValues) => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );
      await updateProfile(userCredential.user, {
        displayName: `${data.name}__${data.role}`,
      });
      logActivity({
          type: 'login',
          description: `New <span class="font-semibold">${data.role}</span>, <span class="font-semibold">${data.name}</span>, created an account.`
      }, userCredential.user.uid);
      toast({
        title: "Account Created!",
        description: "You have been successfully signed up.",
        variant: "success",
      });
      router.push("/dashboard");
    } catch (error: any) {
      toast({
        title: "Sign-up Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleView = () => setIsLoginView(!isLoginView);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
           <Link href="/" className="flex items-center gap-2 justify-center mb-2">
               <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L3 9.2V21.8L16 28L29 21.8V9.2L16 3Z" fill="currentColor" className="text-primary"/>
                <path d="M16 15L29 9.2L16 3L3 9.2L16 15Z" fill="white" fillOpacity="0.5"/>
                <path d="M21 12.5V18.5L16 21.5L11 18.5V12.5L16 9.5L21 12.5Z" fill="white"/>
              </svg>
              <h1 className="text-3xl font-bold">@vertize</h1>
            </Link>
          <CardTitle className="text-2xl">
            {isLoginView ? "Welcome Back!" : "Create an Account"}
          </CardTitle>
          <CardDescription>
            {isLoginView
              ? "Enter your credentials to access your dashboard."
              : "Fill in the details below to join as an Advertiser or Publisher."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoginView ? (
            <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  {...loginForm.register("email")}
                  disabled={loading}
                />
                <p className="text-sm text-destructive">{loginForm.formState.errors.email?.message}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  {...loginForm.register("password")}
                   disabled={loading}
                />
                 <p className="text-sm text-destructive">{loginForm.formState.errors.password?.message}</p>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Log In
              </Button>
            </form>
          ) : (
            <form onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" {...signupForm.register("name")} disabled={loading} />
                 <p className="text-sm text-destructive">{signupForm.formState.errors.name?.message}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email-signup">Email</Label>
                <Input id="email-signup" type="email" placeholder="m@example.com" {...signupForm.register("email")} disabled={loading} />
                <p className="text-sm text-destructive">{signupForm.formState.errors.email?.message}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password-signup">Password</Label>
                <Input id="password-signup" type="password" {...signupForm.register("password")} disabled={loading} />
                <p className="text-sm text-destructive">{signupForm.formState.errors.password?.message}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input id="confirmPassword" type="password" {...signupForm.register("confirmPassword")} disabled={loading} />
                <p className="text-sm text-destructive">{signupForm.formState.errors.confirmPassword?.message}</p>
              </div>
              <div className="space-y-2">
                <Label>Your Role</Label>
                <RadioGroup
                  onValueChange={(value) => signupForm.setValue('role', value as 'advertiser' | 'publisher')}
                  disabled={loading}
                  className="flex gap-4 pt-1"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="advertiser" id="r1" />
                    <Label htmlFor="r1">Advertiser</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="publisher" id="r2" />
                    <Label htmlFor="r2">Publisher</Label>
                  </div>
                </RadioGroup>
                <p className="text-sm text-destructive">{signupForm.formState.errors.role?.message}</p>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Account
              </Button>
            </form>
          )}
        </CardContent>
        <CardFooter className="flex justify-center">
            <Button variant="link" onClick={toggleView} disabled={loading}>
              {isLoginView
                ? "Don't have an account? Sign up"
                : "Already have an account? Log in"}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
