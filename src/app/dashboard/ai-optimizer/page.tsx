import { AIOptimizerClient } from '@/components/ai-optimizer-client';

export default function AIOptimizerPage() {
    return (
        <div className="flex flex-col gap-6">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold">AI Ad Optimizer</h1>
                <p className="text-muted-foreground">
                    Leverage our AI to find the optimal ad placements based on your campaign goals and target audience.
                </p>
            </div>
            <AIOptimizerClient />
        </div>
    );
}
