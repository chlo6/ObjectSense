import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ModeIndicator } from "@/components/mode-indicator";
import { VoiceButton } from "@/components/voice-button";
import { TranscriptDisplay } from "@/components/transcript-display";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useDeviceOrientation } from "@/hooks/use-device-orientation";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Camera, Check, AlertCircle } from "lucide-react";
import type { InsertObject } from "@shared/schema";

export default function Calibrate() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<"voice" | "position">("voice");
  const [objectName, setObjectName] = useState("");
  
  const {
    isListening,
    transcript,
    interimTranscript,
    isSupported,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  const {
    orientation,
    isSupported: isOrientationSupported,
    permissionGranted,
    permissionError,
    requestPermission,
  } = useDeviceOrientation();

  const createObjectMutation = useMutation({
    mutationFn: async (data: InsertObject) => {
      return await apiRequest("POST", "/api/objects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/objects"] });
      toast({
        title: "Object Calibrated!",
        description: `"${objectName}" has been added to your tracked objects.`,
      });
      setTimeout(() => {
        setLocation("/");
      }, 1500);
    },
    onError: () => {
      toast({
        title: "Calibration Failed",
        description: "Failed to save object. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Process voice input for object name
  useEffect(() => {
    if (transcript && step === "voice") {
      setObjectName(transcript);
      stopListening();
      setStep("position");
    }
  }, [transcript, step, stopListening]);

  const handleCapturePosition = async () => {
    if (!isOrientationSupported) {
      toast({
        title: "Not Supported",
        description: "Device orientation is not supported on this device.",
        variant: "destructive",
      });
      return;
    }

    if (!permissionGranted) {
      const granted = await requestPermission();
      if (!granted) {
        return; // Error already shown via permissionError state
      }
    }

    // Guard against null orientation values
    if (orientation.beta === null || orientation.gamma === null || orientation.alpha === null) {
      toast({
        title: "Sensor Not Ready",
        description: "Please wait for sensors to initialize and try again.",
        variant: "destructive",
      });
      return;
    }

    // Use orientation data to approximate position
    const position = {
      x: orientation.beta,
      y: orientation.gamma,
      z: orientation.alpha,
      timestamp: Date.now(),
    };

    createObjectMutation.mutate({
      name: objectName,
      ...position,
    });
  };

  const handleBack = () => {
    if (step === "position") {
      setStep("voice");
      setObjectName("");
      resetTranscript();
    } else {
      setLocation("/");
    }
  };

  if (!isSupported) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="max-w-md p-8">
          <div className="text-center space-y-4">
            <AlertCircle className="h-16 w-16 mx-auto text-destructive" />
            <h1 className="text-3xl font-bold">Not Supported</h1>
            <p className="text-lg text-muted-foreground">
              Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
            </p>
            <Button onClick={() => setLocation("/")} className="mt-4">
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
            onClick={handleBack}
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold flex-1">
            Calibration
          </h1>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        {/* Mode Indicator */}
        <ModeIndicator mode="calibrating" />

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-3">
          <div className={`w-3 h-3 rounded-full ${step === "voice" ? "bg-success" : "bg-success/30"}`} />
          <div className={`w-3 h-3 rounded-full ${step === "position" ? "bg-success" : "bg-muted"}`} />
        </div>

        {step === "voice" ? (
          <>
            {/* Voice Input Step */}
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-semibold">
                Step 1: Say Object Name
              </h2>
              <p className="text-lg text-muted-foreground">
                Tap the microphone and say the name of the object you want to track.
              </p>
            </div>

            <div className="flex justify-center py-8">
              <VoiceButton
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
              />
            </div>

            {(transcript || interimTranscript) && (
              <TranscriptDisplay
                transcript={transcript}
                interimTranscript={interimTranscript}
              />
            )}
          </>
        ) : (
          <>
            {/* Position Capture Step */}
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-semibold">
                Step 2: Touch Object Location
              </h2>
              <p className="text-lg text-muted-foreground">
                Hold your phone near <span className="font-semibold text-foreground">"{objectName}"</span> and tap the button below.
              </p>
            </div>

            {/* Permission Error */}
            {permissionError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Permission Required</AlertTitle>
                <AlertDescription>{permissionError}</AlertDescription>
              </Alert>
            )}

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

            <div className="flex flex-col items-center gap-6 py-8">
              <div className="w-48 h-48 rounded-full bg-muted/30 flex items-center justify-center border-4 border-dashed border-success/50">
                <Camera className="h-24 w-24 text-success" strokeWidth={1.5} />
              </div>

              <Button
                size="lg"
                onClick={handleCapturePosition}
                disabled={createObjectMutation.isPending || !isOrientationSupported}
                className="px-12 py-6 text-lg h-auto min-h-14"
                data-testid="button-capture-position"
              >
                {createObjectMutation.isPending ? (
                  "Saving..."
                ) : (
                  <>
                    <Check className="mr-2 h-5 w-5" />
                    Capture Position
                  </>
                )}
              </Button>
            </div>

            {isOrientationSupported && (
              <div className="bg-muted/30 rounded-lg p-6 space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Sensor Data:
                </p>
                <div className="font-mono text-xs space-y-1">
                  <p>Alpha (Z): {orientation.alpha?.toFixed(2) ?? "Waiting..."}°</p>
                  <p>Beta (X): {orientation.beta?.toFixed(2) ?? "Waiting..."}°</p>
                  <p>Gamma (Y): {orientation.gamma?.toFixed(2) ?? "Waiting..."}°</p>
                </div>
                {!permissionGranted && (
                  <p className="text-xs text-muted-foreground mt-2">
                    Tap "Capture Position" to request sensor access
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
