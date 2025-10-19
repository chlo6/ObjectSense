import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface DirectionIndicatorProps {
  direction: "left" | "right" | "found" | null;
  className?: string;
}

export function DirectionIndicator({ direction, className }: DirectionIndicatorProps) {
  if (!direction) {
    return null;
  }

  const config = {
    left: {
      icon: ArrowLeft,
      label: "Move Left",
      color: "bg-alert text-alert-foreground",
      description: "Follow the vibration on your left",
    },
    right: {
      icon: ArrowRight,
      label: "Move Right",
      color: "bg-alert text-alert-foreground",
      description: "Follow the vibration on your right",
    },
    found: {
      icon: Check,
      label: "Object Found!",
      color: "bg-success text-success-foreground",
      description: "You're very close to the object",
    },
  };

  const current = config[direction];
  const Icon = current.icon;

  return (
    <Card
      className={cn(
        "w-full p-12 flex flex-col items-center justify-center gap-8",
        current.color,
        className
      )}
      data-testid={`card-direction-${direction}`}
      role="status"
      aria-live="assertive"
    >
      <Icon className="h-32 w-32" strokeWidth={2.5} aria-hidden="true" />
      <div className="text-center">
        <h2 className="text-4xl font-bold mb-2" data-testid="text-direction-label">
          {current.label}
        </h2>
        <p className="text-xl opacity-90" data-testid="text-direction-description">
          {current.description}
        </p>
      </div>
    </Card>
  );
}
