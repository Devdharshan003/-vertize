
"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle, Briefcase, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useActivity } from "@/hooks/use-activity";
import { useCampaigns } from "@/hooks/use-campaigns";
import type { Campaign } from "@/hooks/use-campaigns";

const campaignSchema = z.object({
  name: z.string().min(1, "Campaign name is required"),
  goal: z.string().min(1, "Campaign goal is required"),
  budget: z.coerce.number().positive("Budget must be a positive number"),
});

type CampaignFormData = z.infer<typeof campaignSchema>;

export default function CampaignsPage() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const { logActivity } = useActivity();
  const { campaigns, addCampaign } = useCampaigns();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
  });

  const handleAddCampaignSubmit: SubmitHandler<CampaignFormData> = (data) => {
    addCampaign({
      name: data.name,
      goal: data.goal,
      budget: data.budget,
      status: "Active",
    });
    logActivity({
        type: 'default',
        description: `Created new campaign: <span class="font-semibold">${data.name}</span>.`
    });
    setIsCreateDialogOpen(false);
    reset();
  };

  const handleViewCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    setIsViewDialogOpen(true);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold">My Campaigns</h1>
          <p className="text-muted-foreground">Manage and track your advertising campaigns.</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create New Campaign
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Campaign</DialogTitle>
                <DialogDescription>
                  Fill in the details below to launch a new campaign.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(handleAddCampaignSubmit)} className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">Name</Label>
                  <Input id="name" {...register("name")} className="col-span-3" />
                  {errors.name && <p className="col-span-4 text-right text-destructive text-sm">{errors.name.message}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="goal" className="text-right">Goal</Label>
                  <Textarea id="goal" {...register("goal")} className="col-span-3" />
                  {errors.goal && <p className="col-span-4 text-right text-destructive text-sm">{errors.goal.message}</p>}
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="budget" className="text-right">Budget (₹)</Label>
                  <Input id="budget" type="number" step="100" {...register("budget")} className="col-span-3" />
                  {errors.budget && <p className="col-span-4 text-right text-destructive text-sm">{errors.budget.message}</p>}
                </div>
                <DialogFooter>
                  <Button type="submit">Create Campaign</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Campaign List</CardTitle>
          <CardDescription>An overview of your current advertising campaigns.</CardDescription>
        </CardHeader>
        <CardContent>
           {campaigns.length > 0 ? (
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Campaign Name</TableHead>
                      <TableHead>Goal</TableHead>
                      <TableHead>Budget</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {campaigns.map((campaign) => (
                      <TableRow key={campaign.id}>
                        <TableCell className="font-medium">{campaign.name}</TableCell>
                        <TableCell className="text-sm text-muted-foreground truncate max-w-xs">{campaign.goal}</TableCell>
                        <TableCell>₹{campaign.budget.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={campaign.status === 'Active' ? 'success' : campaign.status === 'Paused' ? 'warning' : 'secondary'}>
                            {campaign.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                           <Button variant="outline" size="sm" onClick={() => handleViewCampaign(campaign)}>View</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-16 border-2 border-dashed rounded-lg">
                  <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-medium">No campaigns found</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Get started by creating your first campaign.</p>
                  <Button className="mt-6" onClick={() => setIsCreateDialogOpen(true)}>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Create Campaign
                  </Button>
               </div>
            )}
        </CardContent>
      </Card>

      {/* View Campaign Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="sm:max-w-md">
           {selectedCampaign && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedCampaign.name}</DialogTitle>
                <DialogDescription>
                  Campaign ID: {selectedCampaign.id}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1 font-semibold text-muted-foreground">Status</div>
                    <div className="col-span-2">
                      <Badge variant={selectedCampaign.status === 'Active' ? 'success' : selectedCampaign.status === 'Paused' ? 'warning' : 'secondary'}>
                        {selectedCampaign.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1 font-semibold text-muted-foreground">Budget</div>
                    <div className="col-span-2">₹{selectedCampaign.budget.toLocaleString()}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="col-span-1 font-semibold text-muted-foreground">Goal</div>
                    <div className="col-span-2 text-sm">{selectedCampaign.goal}</div>
                  </div>
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setIsViewDialogOpen(false)}>Close</Button>
              </DialogFooter>
            </>
           )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

    
