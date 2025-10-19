import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ModeIndicator } from "@/components/mode-indicator";
import { VoiceButton } from "@/components/voice-button";
import { TranscriptDisplay } from "@/components/transcript-display";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import type { StoredObject } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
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

  const { data: objects = [], isLoading: isLoadingObjects } = useQuery<StoredObject[]>({
    queryKey: ["/api/objects"],
  });

  // Process voice commands
  useEffect(() => {
    if (transcript) {
      const lowerTranscript = transcript.toLowerCase().trim();

      // Check for "find" command
      if (lowerTranscript.startsWith("find ")) {
        const objectName = transcript.substring(5).trim();
        
        // Check if object exists
        const foundObject = objects.find(
          obj => obj.name.toLowerCase() === objectName.toLowerCase()
        );

        if (foundObject) {
          setLocation(`/find?object=${encodeURIComponent(objectName)}`);
        } else {
          toast({
            title: "Object not found",
            description: `"${objectName}" hasn't been calibrated yet.`,
            variant: "destructive",
          });
        }
        
        resetTranscript();
      } else if (lowerTranscript.includes("calibrate") || lowerTranscript.includes("calibration")) {
        setLocation("/calibrate");
        resetTranscript();
      } else if (lowerTranscript.includes("object") || lowerTranscript.includes("list")) {
        setLocation("/objects");
        resetTranscript();
      }
    }
  }, [transcript, objects, setLocation, toast, resetTranscript]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast({
        title: "Speech Recognition Error",
        description: error === "not-allowed" 
          ? "Please allow microphone access to use voice commands."
          : "Failed to recognize speech. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  if (!isSupported) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-3xl font-bold mb-4">Not Supported</h1>
          <p className="text-lg text-muted-foreground">
            Your browser doesn't support speech recognition. Please use Chrome, Edge, or Safari.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold" data-testid="text-app-title">
            Object Finder
          </h1>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-6 py-8 space-y-8">
        {/* Mode Indicator */}
        <ModeIndicator mode="ready" />

        {/* Quick Stats */}
        <div className="text-center">
          {isLoadingObjects ? (
            <p className="text-lg text-muted-foreground">
              <span className="inline-block w-16 h-8 bg-muted rounded animate-pulse" />
            </p>
          ) : (
            <p className="text-lg text-muted-foreground" data-testid="text-object-count">
              <span className="text-2xl font-bold text-foreground">{objects.length}</span> object{objects.length !== 1 ? 's' : ''} tracked
            </p>
          )}
        </div>

        {/* Voice Button */}
        <div className="flex justify-center py-8">
          <VoiceButton
            isListening={isListening}
            onStart={startListening}
            onStop={stopListening}
          />
        </div>

        {/* Transcript Display */}
        {(transcript || interimTranscript) && (
          <TranscriptDisplay
            transcript={transcript}
            interimTranscript={interimTranscript}
          />
        )}

        {/* Instructions */}
        <div className="space-y-6 pt-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold mb-4">Voice Commands</h2>
            <div className="space-y-3 text-left max-w-md mx-auto">
              <div className="p-4 rounded-lg bg-muted/30">
                <p className="font-mono text-lg text-primary">"Find [object name]"</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Locate a calibrated object
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/30">
                <p className="font-mono text-lg text-primary">"Calibrate"</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Start calibration mode
                </p>
              </div>
              <div className="p-4 rounded-lg bg-muted/30">
                <p className="font-mono text-lg text-primary">"Objects" or "List"</p>
                <p className="text-sm text-muted-foreground mt-1">
                  View all tracked objects
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
