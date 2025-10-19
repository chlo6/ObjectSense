import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface TranscriptDisplayProps {
  transcript: string;
  interimTranscript: string;
  className?: string;
}

export function TranscriptDisplay({
  transcript,
  interimTranscript,
  className,
}: TranscriptDisplayProps) {
  const hasContent = transcript || interimTranscript;

  if (!hasContent) {
    return null;
  }

  return (
    <Card
      className={cn(
        "w-full p-6 bg-muted/50 border-muted",
        className
      )}
      data-testid="card-transcript"
    >
      <p className="text-lg text-muted-foreground mb-1 font-medium">
        You said:
      </p>
      <p className="text-2xl font-semibold text-foreground" data-testid="text-transcript-content">
        {transcript}
        {interimTranscript && (
          <span className="text-muted-foreground italic"> {interimTranscript}</span>
        )}
      </p>
    </Card>
  );
}
