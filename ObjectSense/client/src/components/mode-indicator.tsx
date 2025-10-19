import { cn } from "@/lib/utils";
import { Home, ScanLine, Target } from "lucide-react";
import { Card } from "@/components/ui/card";

type ModeType = "ready" | "calibrating" | "finding";

interface ModeIndicatorProps {
  mode: ModeType;
  objectName?: string;
  className?: string;
}

const modeConfig = {
  ready: {
    icon: Home,
    label: "Ready",
    description: "Tap microphone to begin",
    color: "bg-primary text-primary-foreground",
    iconColor: "text-primary-foreground",
  },
  calibrating: {
    icon: ScanLine,
    label: "Calibrating",
    description: "Say object name and touch location",
    color: "bg-success text-success-foreground",
    iconColor: "text-success-foreground",
  },
  finding: {
    icon: Target,
    label: "Finding",
    description: "Follow the vibration guidance",
    color: "bg-alert text-alert-foreground",
    iconColor: "text-alert-foreground",
  },
};

export function ModeIndicator({ mode, objectName, className }: ModeIndicatorProps) {
  const config = modeConfig[mode];
  const Icon = config.icon;

  return (
    <Card
      className={cn(
        "w-full p-8 transition-all duration-300",
        config.color,
        className
      )}
      data-testid={`card-mode-${mode}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-6">
        <div className="flex-shrink-0">
          <Icon className={cn("h-12 w-12", config.iconColor)} strokeWidth={2} aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-3xl font-bold leading-tight" data-testid={`text-mode-label-${mode}`}>
            {config.label}
            {objectName && mode === "finding" && (
              <span className="block text-2xl font-semibold mt-1 opacity-90">
                {objectName}
              </span>
            )}
          </h2>
          <p className="text-lg mt-1 opacity-90" data-testid="text-mode-description">
            {config.description}
          </p>
        </div>
      </div>
    </Card>
  );
}
