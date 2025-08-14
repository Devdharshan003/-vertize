
"use client";

import React, { createContext, useState, useContext, useEffect, ReactNode, useCallback } from 'react';
import { useAuth } from './use-auth';

const initialDigitalAds = [
  {
    id: 1,
    platform: "FashionBlog.com",
    platformIcon: "https://placehold.co/40x40.png",
    aiHint: "fashion logo",
    type: "Banner Ad",
    placement: "Homepage Header",
    cpm: 1040,
    audience: "2.5M monthly visits",
    status: "Available",
    publisherId: "publisher1_uid",
    purchasedBy: null,
  },
  {
    id: 2,
    platform: "GamerHub App",
    platformIcon: "https://placehold.co/40x40.png",
    aiHint: "gaming logo",
    type: "In-App Video",
    placement: "Pre-roll",
    cpm: 2080,
    audience: "500K DAU",
    status: "Available",
    publisherId: "publisher2_uid",
    purchasedBy: null,
  },
  {
    id: 3,
    platform: "TechNews Weekly",
    platformIcon: "https://placehold.co/40x40.png",
    aiHint: "tech logo",
    type: "Sponsored Article",
    placement: "Newsletter",
    cpm: 4160,
    audience: "1M Subscribers",
    status: "Limited Slots",
    publisherId: "publisher1_uid",
    purchasedBy: null,
  },
  {
    id: 4,
    platform: "FoodieFinds",
    platformIcon: "https://placehold.co/40x40.png",
    aiHint: "food logo",
    type: "Banner Ad",
    placement: "Sidebar",
    cpm: 728,
    audience: "750K monthly visits",
    status: "Available",
    publisherId: "publisher2_uid",
    purchasedBy: null,
  },
  {
    id: 5,
    platform: "TravelScape",
    platformIcon: "https://placehold.co/40x40.png",
    aiHint: "travel logo",
    type: "Sponsored Placement",
    placement: "Search Results",
    cpm: 2926,
    audience: "1.2M monthly visits",
    status: "Unavailable",
    publisherId: "publisher1_uid",
    purchasedBy: null,
  },
  {
    id: 6,
    platform: "MusicStreamz",
    platformIcon: "https://placehold.co/40x40.png",
    aiHint: "music logo",
    type: "Audio Ad",
    placement: "Mid-roll",
    cpm: 1497,
    audience: "3M Active Users",
    status: "Available",
    publisherId: "publisher2_uid",
    purchasedBy: null,
  },
];


const DIGITAL_ADS_STORAGE_KEY = 'vertize-digital-ads';

export type AdStatus = "Available" | "Limited Slots" | "Unavailable" | "Purchased";
export type DigitalAd = {
  id: number;
  platform: string;
  platformIcon: string;
  aiHint: string;
  type: string;
  placement: string;
  cpm: number;
  audience: string;
  status: AdStatus;
  publisherId: string;
  purchasedBy: string | null;
};

type DigitalAdsContextType = {
  ads: DigitalAd[];
  addAd: (ad: Omit<DigitalAd, 'id' | 'status' | 'publisherId' | 'purchasedBy'>) => void;
  removeAd: (adId: number) => void;
  purchaseAd: (adId: number, advertiserId: string) => DigitalAd | null;
  cancelPurchase: (adId: number) => void;
  updateAd: (adId: number, updatedAd: Omit<DigitalAd, 'id' | 'status' | 'publisherId' | 'purchasedBy'>) => void;
  getAdOwner: (adId: number) => string | null;
  isLoaded: boolean;
};

const DigitalAdsContext = createContext<DigitalAdsContextType | undefined>(undefined);

export const DigitalAdsProvider = ({ children }: { children: ReactNode }) => {
  const [ads, setAds] = useState<DigitalAd[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    try {
      const storedAds = localStorage.getItem(DIGITAL_ADS_STORAGE_KEY);
      if (storedAds) {
        setAds(JSON.parse(storedAds));
      } else {
        localStorage.setItem(DIGITAL_ADS_STORAGE_KEY, JSON.stringify(initialDigitalAds));
        setAds(initialDigitalAds);
      }
    } catch (error) {
      console.error("Failed to read digital ads from localStorage", error);
      setAds(initialDigitalAds);
    } finally {
        setIsLoaded(true);
    }
  }, []);
  
  const updateAndPersistAds = (newAds: DigitalAd[]) => {
      setAds(newAds);
      try {
        localStorage.setItem(DIGITAL_ADS_STORAGE_KEY, JSON.stringify(newAds));
      } catch (error) {
        console.error("Failed to save digital ads to localStorage", error);
      }
  }

  const addAd = (newAdData: Omit<DigitalAd, 'id' | 'status' | 'publisherId' | 'purchasedBy'>) => {
    if (!user) return;
    const currentAds = JSON.parse(localStorage.getItem(DIGITAL_ADS_STORAGE_KEY) || '[]');
    const newAd: DigitalAd = {
        ...newAdData,
        id: currentAds.length > 0 ? Math.max(...currentAds.map((ad: DigitalAd) => ad.id)) + 1 : 1,
        status: 'Available',
        publisherId: user.uid,
        purchasedBy: null,
    };
    const updatedAds = [newAd, ...currentAds];
    updateAndPersistAds(updatedAds);
  };

  const removeAd = (adId: number) => {
     const currentAds = JSON.parse(localStorage.getItem(DIGITAL_ADS_STORAGE_KEY) || '[]');
     const updatedAds = currentAds.filter((ad: DigitalAd) => ad.id !== adId);
     updateAndPersistAds(updatedAds);
  };

  const purchaseAd = (adId: number, advertiserId: string): DigitalAd | null => {
    const currentAds: DigitalAd[] = JSON.parse(localStorage.getItem(DIGITAL_ADS_STORAGE_KEY) || '[]');
    let purchasedAd: DigitalAd | null = null;
    
    const newAds = currentAds.map(ad => {
        if (ad.id === adId && ad.status !== "Purchased" && ad.status !== "Unavailable") {
            purchasedAd = { ...ad, status: "Purchased", purchasedBy: advertiserId };
            return purchasedAd;
        }
        return ad;
    });

    if (purchasedAd) {
      updateAndPersistAds(newAds);
    }
    
    return purchasedAd;
  };
  
  const cancelPurchase = (adId: number) => {
    const currentAds: DigitalAd[] = JSON.parse(localStorage.getItem(DIGITAL_ADS_STORAGE_KEY) || '[]');
    const newAds = currentAds.map(ad =>
        ad.id === adId ? { ...ad, status: "Available", purchasedBy: null } : ad
    );
    updateAndPersistAds(newAds);
  };

  const updateAd = (adId: number, updatedAdData: Omit<DigitalAd, 'id' | 'status' | 'publisherId' | 'purchasedBy'>) => {
    const currentAds: DigitalAd[] = JSON.parse(localStorage.getItem(DIGITAL_ADS_STORAGE_KEY) || '[]');
    const newAds = currentAds.map(ad =>
        ad.id === adId ? { ...ad, ...updatedAdData } : ad
    );
    updateAndPersistAds(newAds);
  };

  const getAdOwner = (adId: number): string | null => {
      const ad = ads.find(a => a.id === adId);
      return ad ? ad.publisherId : null;
  }

  return (
    <DigitalAdsContext.Provider value={{ ads, addAd, removeAd, purchaseAd, cancelPurchase, updateAd, getAdOwner, isLoaded }}>
      {children}
    </DigitalAdsContext.Provider>
  );
};

export const useDigitalAds = () => {
  const context = useContext(DigitalAdsContext);
  if (context === undefined) {
    throw new Error('useDigitalAds must be used within a DigitalAdsProvider');
  }
  return context;
};
