import { useState } from "react";
import { Link } from "wouter";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Search, Trash2, MapPin, Calendar } from "lucide-react";
import type { StoredObject } from "@shared/schema";

export default function Objects() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: objects = [], isLoading } = useQuery<StoredObject[]>({
    queryKey: ["/api/objects"],
  });

  const deleteObjectMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/objects/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/objects"] });
      toast({
        title: "Object Deleted",
        description: "Object has been removed from tracking.",
      });
    },
    onError: () => {
      toast({
        title: "Delete Failed",
        description: "Failed to delete object. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredObjects = objects.filter(obj =>
    obj.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b border-border">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold flex-1">
            Tracked Objects
          </h1>
          <ThemeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-6 py-8 space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search objects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-lg"
            data-testid="input-search-objects"
          />
        </div>

        {/* Stats */}
        <div className="text-center py-4">
          <p className="text-lg text-muted-foreground" data-testid="text-stats">
            {filteredObjects.length} of {objects.length} object{objects.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Object List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-6 bg-muted rounded w-1/2 mb-3" />
                <div className="h-4 bg-muted rounded w-3/4" />
              </Card>
            ))}
          </div>
        ) : filteredObjects.length === 0 ? (
          <Card className="p-12">
            <div className="text-center space-y-4">
              <MapPin className="h-16 w-16 mx-auto text-muted-foreground" />
              <h2 className="text-2xl font-semibold">
                {searchQuery ? "No Results" : "No Objects Yet"}
              </h2>
              <p className="text-muted-foreground">
                {searchQuery 
                  ? `No objects match "${searchQuery}"`
                  : "Start calibrating objects to track their locations."
                }
              </p>
              {!searchQuery && (
                <Link href="/calibrate">
                  <Button className="mt-4" data-testid="button-start-calibrating">
                    Start Calibrating
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredObjects.map((obj) => (
              <Card
                key={obj.id}
                className="p-6 hover-elevate transition-all"
                data-testid={`card-object-${obj.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-2xl font-semibold mb-2" data-testid={`text-object-name-${obj.id}`}>
                      {obj.name}
                    </h3>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(obj.timestamp)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span className="font-mono text-xs">
                          X:{obj.x.toFixed(1)} Y:{obj.y.toFixed(1)} Z:{obj.z.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteObjectMutation.mutate(obj.id)}
                    disabled={deleteObjectMutation.isPending}
                    data-testid={`button-delete-${obj.id}`}
                    aria-label={`Delete ${obj.name}`}
                  >
                    <Trash2 className="h-5 w-5 text-destructive" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
