import { Home, List, ScanLine } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/calibrate", icon: ScanLine, label: "Calibrate" },
  { path: "/objects", icon: List, label: "Objects" },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border z-50"
      data-testid="nav-bottom"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-around gap-2 max-w-2xl mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex flex-col items-center justify-center py-3 px-6 flex-1 transition-colors duration-200 min-h-[64px]",
                "hover-elevate active-elevate-2",
                isActive && "bg-primary/10"
              )}
              data-testid={`link-nav-${item.label.toLowerCase()}`}
            >
              <Icon
                className={cn(
                  "h-6 w-6 mb-1",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
                strokeWidth={2}
              />
              <span
                className={cn(
                  "text-xs font-medium",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
