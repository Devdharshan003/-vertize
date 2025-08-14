
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowRight, Bot, Building, LayoutGrid, MessageCircle, ShieldCheck, Banknote } from "lucide-react"

function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-sm border-b">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L3 9.2V21.8L16 28L29 21.8V9.2L16 3Z" fill="currentColor" className="text-primary"/>
                <path d="M16 15L29 9.2L16 3L3 9.2L16 15Z" fill="white" fillOpacity="0.5"/>
                <path d="M21 12.5V18.5L16 21.5L11 18.5V12.5L16 9.5L21 12.5Z" fill="white"/>
            </svg>
            <h1 className="text-2xl font-bold text-foreground">@vertize</h1>
        </Link>
        <nav className="hidden md:flex gap-6 items-center">
            <Link href="/dashboard/marketplace" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Marketplace</Link>
            <Link href="/dashboard/digital-ads" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Digital Ads</Link>
            <Link href="/dashboard/ai-optimizer" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">AI Optimizer</Link>
        </nav>
        <div className="flex items-center gap-2">
            <Link href="/auth" className={buttonVariants({ variant: "ghost" })}>
                Log In
            </Link>
            <Link href="/auth" className={buttonVariants({ variant: "default" })}>
                Sign Up
            </Link>
        </div>
      </div>
    </header>
  )
}

const features = [
    {
        icon: <Building className="h-8 w-8 text-primary" />,
        title: "Physical Ad Marketplace",
        description: "Discover and book prime physical ad locations like billboards, rooftops, and transit spaces.",
    },
    {
        icon: <LayoutGrid className="h-8 w-8 text-primary" />,
        title: "Digital Ad Placements",
        description: "Purchase banner slots, in-app ads, and sponsored content on a wide range of digital platforms.",
    },
    {
        icon: <MessageCircle className="h-8 w-8 text-primary" />,
        title: "Secure Communication",
        description: "Connect directly with space owners and service providers through verified, secure messaging channels.",
    },
    {
        icon: <Banknote className="h-8 w-8 text-primary" />,
        title: "Escrow-Based Payments",
        description: "Transact with confidence using our secure escrow system that protects both advertisers and sellers.",
    },
    {
        icon: <Bot className="h-8 w-8 text-primary" />,
        title: "AI-Powered Optimizer",
        description: "Leverage AI to get optimal ad placement suggestions tailored to your audience and campaign goals.",
    },
    {
        icon: <ShieldCheck className="h-8 w-8 text-primary" />,
        title: "Verified & Secure",
        description: "Operate in a scam-free environment with verified accounts and secure infrastructure.",
    }
]

function Footer() {
    return (
        <footer className="py-8 bg-muted/50 border-t">
            <div className="container mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-center text-center md:text-left">
                <div className="flex items-center gap-2">
                     <svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 3L3 9.2V21.8L16 28L29 21.8V9.2L16 3Z" fill="currentColor" className="text-primary"/>
                        <path d="M16 15L29 9.2L16 3L3 9.2L16 15Z" fill="white" fillOpacity="0.5"/>
                        <path d="M21 12.5V18.5L16 21.5L11 18.5V12.5L16 9.5L21 12.5Z" fill="white"/>
                    </svg>
                    <span className="font-semibold">@vertize</span>
                </div>
                <p className="text-sm text-muted-foreground mt-4 md:mt-0">
                    © {new Date().getFullYear()} @vertize. All rights reserved.
                </p>
                 <div className="flex gap-4 mt-4 md:mt-0">
                    <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Privacy Policy</Link>
                    <Link href="#" className="text-sm text-muted-foreground hover:text-foreground">Terms of Service</Link>
                </div>
            </div>
        </footer>
    )
}

export default function LandingPage() {
    return (
        <div className="bg-background min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
                <section className="pt-32 pb-20 md:pt-48 md:pb-32 text-center bg-card">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="max-w-3xl mx-auto">
                            <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-6 text-foreground">
                                The Unified Marketplace for Digital & Physical Advertising
                            </h1>
                            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                                Connect, transact, and manage your online and offline ad campaigns seamlessly in one secure ecosystem.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
                                    Go to Dashboard <ArrowRight className="ml-2"/>
                                </Link>
                                <Link href="/auth" className={buttonVariants({ size: "lg", variant: "secondary" })}>
                                    Create Free Account
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
                
                <section id="features" className="py-20 md:py-24">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="text-center max-w-2xl mx-auto">
                            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need to Advertise</h2>
                            <p className="text-muted-foreground mb-12">
                                From city billboards to website banners, @vertize provides the tools to launch and manage successful campaigns.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                            {features.map((feature, i) => (
                                <Card key={i} className="bg-card text-center flex flex-col items-center p-8 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 border">
                                    <div className="p-4 bg-primary/10 rounded-full mb-4">
                                        {feature.icon}
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                                    <p className="text-muted-foreground text-sm flex-grow">{feature.description}</p>
                                 </Card>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="py-20 md:py-24 bg-card">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="bg-background rounded-lg p-10 text-center shadow-lg border">
                            <h2 className="text-3xl font-bold mb-4">Ready to Amplify Your Reach?</h2>
                            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                                Join @vertize today and unlock a world of advertising opportunities.
                                It's free to get started.
                            </p>
                            <Link href="/auth" className={buttonVariants({ size: "lg" })}>
                                Get Started Now <ArrowRight className="ml-2"/>
                            </Link>
                        </div>
                    </div>
                </section>

            </main>
            <Footer />
        </div>
    )
}
