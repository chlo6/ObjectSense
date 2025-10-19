import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ModeIndicator } from "@/components/mode-indicator";
import { DirectionIndicator } from "@/components/direction-indicator";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { useDeviceOrientation } from "@/hooks/use-device-orientation";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, AlertCircle, Loader2, Play, Wifi, WifiOff } from "lucide-react";
import type { StoredObject } from "@shared/schema";

export default function Find() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [direction, setDirection] = useState<"left" | "right" | "found" | null>(null);
  const [isActive, setIsActive] = useState(false);
  
  // Get object name from URL params
  const params = new URLSearchParams(window.location.search);
  const objectName = params.get("object") || "";

  const { data: objects = [], isLoading } = useQuery<StoredObject[]>({
    queryKey: ["/api/objects"],
  });

  const {
    orientation,
    isSupported: isOrientationSupported,
    permissionGranted,
    permissionError,
    requestPermission,
  } = useDeviceOrientation();

  const targetObject = objects.find(
    obj => obj.name.toLowerCase() === objectName.toLowerCase()
  );

  // WebSocket connection for vibration commands
  const { isConnected, isRegistered, sendVibration } = useWebSocket({
    deviceId: 'default',
    onError: (error) => {
      toast({
        title: "Connection Error",
        description: error,
        variant: "destructive",
      });
    },
  });

  // Handle start finding - request permission in response to user gesture
  const handleStartFinding = async () => {
    if (!isOrientationSupported) {
      toast({
        title: "Not Supported",
        description: "Device orientation is not supported on this device.",
        variant: "destructive",
      });
      return;
    }

    // Request permission (only works when called from user gesture)
    const granted = await requestPermission();
    if (granted) {
      setIsActive(true);
    }
  };

  // Calculate direction and send vibration commands
  useEffect(() => {
    if (!isActive || !targetObject) {
      return;
    }

    // Guard against null orientation values
    if (orientation.beta === null || orientation.gamma === null || orientation.alpha === null) {
      setDirection(null);
      return;
    }

    // Simple directional calculation based on orientation
    const currentX = orientation.beta;
    const currentY = orientation.gamma;
    
    const deltaX = targetObject.x - currentX;
    const deltaY = targetObject.y - currentY;
    
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    
    if (distance < 5) {
      // Very close to object
      setDirection("found");
      sendVibration("both", 500);
    } else if (Math.abs(deltaY) > Math.abs(deltaX)) {
      // More horizontal movement needed
      if (deltaY > 0) {
        setDirection("right");
        sendVibration("right", 300);
      } else {
        setDirection("left");
        sendVibration("left", 300);
      }
    } else {
      setDirection(null);
      sendVibration("stop");
    }
  }, [isActive, orientation, targetObject, sendVibration]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="p-12">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="text-lg text-muted-foreground">Loading objects...</p>
          </div>
        </Card>
      </div>
    );
  }

  // Object not found
  if (!targetObject) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="max-w-md p-8">
          <div className="text-center space-y-4">
            <AlertCircle className="h-16 w-16 mx-auto text-destructive" />
            <h1 className="text-3xl font-bold">Object Not Found</h1>
            <p className="text-lg text-muted-foreground">
              "{objectName}" hasn't been calibrated yet.
            </p>
            <Button onClick={() => setLocation("/")} data-testid="button-go-home" className="mt-4">
              Go Home
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold flex-1">
            Finding Mode
          </h1>
          <div className="flex items-center gap-2">
            <Badge variant={isRegistered ? "default" : "secondary"} className="gap-1" data-testid="badge-connection">
              {isRegistered ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {isRegistered ? "Connected" : "Disconnected"}
            </Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        {/* Mode Indicator */}
        <ModeIndicator mode="finding" objectName={targetObject.name} />

        {/* Not Supported Warning */}
        {!isOrientationSupported && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Not Supported</AlertTitle>
            <AlertDescription>
              Device orientation sensors are not available on this device.
            </AlertDescription>
          </Alert>
        )}

        {!isActive ? (
          <>
            {/* Start Finding Button */}
            <div className="flex flex-col items-center gap-6 py-8">
              <div className="text-center space-y-4 mb-4">
                <h2 className="text-2xl font-semibold">Ready to Find</h2>
                <p className="text-lg text-muted-foreground">
                  Tap the button below to start locating <span className="font-semibold text-foreground">"{targetObject.name}"</span>
                </p>
              </div>

              <Button
                size="lg"
                onClick={handleStartFinding}
                disabled={!isOrientationSupported}
                className="px-12 py-6 text-lg h-auto min-h-14"
                data-testid="button-start-finding"
              >
                <Play className="mr-2 h-5 w-5" />
                Start Finding
              </Button>
            </div>

            {/* Permission Error with Retry */}
            {permissionError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Permission Required</AlertTitle>
                <AlertDescription className="space-y-3">
                  <p>{permissionError}</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleStartFinding}
                    data-testid="button-retry-permission"
                  >
                    Try Again
                  </Button>
                </AlertDescription>
              </Alert>
            )}
          </>
        ) : (
          <>
            {/* Sensors not ready */}
            {permissionGranted && (orientation.beta === null || orientation.gamma === null) && (
              <Alert>
                <Loader2 className="h-4 w-4 animate-spin" />
                <AlertTitle>Initializing Sensors</AlertTitle>
                <AlertDescription>
                  Waiting for device sensors to initialize...
                </AlertDescription>
              </Alert>
            )}

            {/* Direction Indicator */}
            {direction && (
              <DirectionIndicator direction={direction} />
            )}

            {/* Instructions */}
            <div className="text-center space-y-4 p-6 bg-muted/30 rounded-lg">
              <h2 className="text-xl font-semibold">How It Works</h2>
              <p className="text-muted-foreground leading-relaxed">
                Move your hand around and follow the vibration feedback. Left vibration means move left, 
                right vibration means move right. Both sides vibrating means you've found the object!
              </p>
            </div>

            {/* Position Data (Debug) */}
            <div className="bg-muted/30 rounded-lg p-6 space-y-2">
              <p className="text-sm font-medium text-muted-foreground">
                Current Position:
              </p>
              <div className="font-mono text-xs space-y-1">
                <p>X: {orientation.beta?.toFixed(2) ?? "Waiting..."}° (Target: {targetObject.x.toFixed(2)}°)</p>
                <p>Y: {orientation.gamma?.toFixed(2) ?? "Waiting..."}° (Target: {targetObject.y.toFixed(2)}°)</p>
                <p>Z: {orientation.alpha?.toFixed(2) ?? "Waiting..."}° (Target: {targetObject.z.toFixed(2)}°)</p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
