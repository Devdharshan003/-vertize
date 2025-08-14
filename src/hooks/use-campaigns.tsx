
"use client";

import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './use-auth';

export type Campaign = {
  id: string;
  name: string;
  goal: string;
  budget: number;
  status: "Active" | "Paused" | "Ended";
};

type CampaignsContextType = {
  campaigns: Campaign[];
  addCampaign: (campaign: Omit<Campaign, 'id'>) => void;
};

const CampaignsContext = createContext<CampaignsContextType | undefined>(undefined);

export const CampaignsProvider = ({ children }: { children: ReactNode }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const { user } = useAuth();

  const getStorageKey = useCallback(() => {
    return user ? `vertize-campaigns-${user.uid}` : null;
  }, [user]);

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
        try {
            const storedCampaigns = localStorage.getItem(storageKey);
            if (storedCampaigns) {
                setCampaigns(JSON.parse(storedCampaigns));
            } else {
                setCampaigns([]);
            }
        } catch (error) {
            console.error("Failed to read campaigns from localStorage", error);
            setCampaigns([]);
        }
    } else {
        setCampaigns([]);
    }
  }, [user, getStorageKey]);

  useEffect(() => {
    const storageKey = getStorageKey();
    if (storageKey) {
        try {
            localStorage.setItem(storageKey, JSON.stringify(campaigns));
        } catch (error) {
            console.error("Failed to save campaigns to localStorage", error);
        }
    }
  }, [campaigns, user, getStorageKey]);

  const addCampaign = (newCampaignData: Omit<Campaign, 'id'>) => {
    setCampaigns(prevCampaigns => {
      const newCampaign: Campaign = {
        ...newCampaignData,
        id: `CAMP-${String(Date.now()).slice(-7)}`,
      };
      return [newCampaign, ...prevCampaigns];
    });
  };

  return (
    <CampaignsContext.Provider value={{ campaigns, addCampaign }}>
      {children}
    </CampaignsContext.Provider>
  );
};

export const useCampaigns = () => {
  const context = useContext(CampaignsContext);
  if (context === undefined) {
    throw new Error('useCampaigns must be used within a CampaignsProvider');
  }
  return context;
};

    
