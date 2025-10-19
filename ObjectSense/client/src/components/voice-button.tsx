import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface VoiceButtonProps {
  isListening: boolean;
  onStart: () => void;
  onStop: () => void;
  disabled?: boolean;
  className?: string;
}

export function VoiceButton({
  isListening,
  onStart,
  onStop,
  disabled = false,
  className,
}: VoiceButtonProps) {
  const handleClick = () => {
    if (isListening) {
      onStop();
    } else {
      onStart();
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-6", className)} role="region" aria-label="Voice control">
      <Button
        onClick={handleClick}
        disabled={disabled}
        className={cn(
          "relative rounded-full p-0 transition-all duration-300 border-4 overflow-visible",
          "w-32 h-32 flex items-center justify-center",
          isListening
            ? "bg-destructive border-destructive-foreground/20 shadow-lg shadow-destructive/50 hover:bg-destructive"
            : "bg-primary border-primary-foreground/20 shadow-md",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        data-testid="button-voice-control"
        aria-label={isListening ? "Stop listening" : "Start voice command"}
        aria-live="polite"
      >
        {/* Pulsing ring animation when listening */}
        {isListening && (
          <>
            <div className="absolute inset-0 rounded-full bg-destructive animate-ping opacity-25" />
            <div className="absolute inset-0 rounded-full bg-destructive animate-pulse opacity-30" />
          </>
        )}

        {/* Icon */}
        {isListening ? (
          <MicOff className="h-16 w-16 text-destructive-foreground relative z-10" strokeWidth={2.5} />
        ) : (
          <Mic className="h-16 w-16 text-primary-foreground relative z-10" strokeWidth={2.5} />
        )}
      </Button>

      {/* Status text */}
      <p
        className={cn(
          "text-xl font-semibold transition-colors duration-300",
          isListening ? "text-destructive" : "text-muted-foreground"
        )}
        data-testid="text-voice-status"
        aria-live="polite"
      >
        {isListening ? "Listening..." : "Tap to speak"}
      </p>
    </div>
  );
}
