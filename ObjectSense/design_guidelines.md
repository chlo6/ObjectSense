# Design Guidelines: Assistive Object Finder for Visually Impaired Users

## Design Approach
**Selected Approach:** Material Design System with Accessibility-First Modifications

**Justification:** This assistive technology app requires maximum accessibility, clarity, and reliability. Material Design provides excellent accessibility guidelines, high contrast patterns, and clear visual feedback systems essential for users with visual impairments and their caregivers who may assist with setup.

**Key Design Principles:**
1. **Extreme Clarity:** Every element must be immediately understandable
2. **Voice-First Interface:** Visual design supports voice interaction, not replaces it
3. **High Contrast Always:** Maximum readability in all lighting conditions
4. **Large Touch Targets:** Minimum 56px (Material Design standard for accessibility)
5. **Immediate Feedback:** Every action provides instant visual and auditory confirmation

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 220 15% 12% (deep blue-gray)
- Surface: 220 15% 18% (elevated surfaces)
- Primary: 210 100% 65% (bright accessible blue)
- Success/Active: 142 70% 50% (calibration/tracking active state)
- Alert/Find: 25 95% 60% (finding mode indicator)
- Text Primary: 0 0% 98%
- Text Secondary: 220 10% 70%

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Primary: 210 100% 45%
- Success/Active: 142 70% 40%
- Alert/Find: 25 95% 50%
- Text Primary: 220 15% 12%
- Text Secondary: 220 10% 40%

### B. Typography

**Font Families:**
- Primary: 'Inter' (Google Fonts) - excellent legibility, accessible
- Monospace: 'JetBrains Mono' for status indicators

**Type Scale:**
- Hero Text (Mode Headers): 48px / font-bold
- Primary Actions: 32px / font-semibold
- Instructions: 24px / font-medium
- Status Text: 20px / font-normal
- Helper Text: 16px / font-normal

**Line Heights:** 1.5 minimum for all text (accessibility requirement)

### C. Layout System

**Tailwind Spacing Primitives:** Use units of 4, 6, 8, 12, 16 for consistency
- Component padding: p-8
- Section spacing: space-y-12
- Button padding: px-12 py-6
- Card/Container: p-8 rounded-2xl

**Grid Structure:**
- Mobile-first, single-column layout (max-w-2xl centered)
- Large touch zones with 16px minimum spacing between interactive elements

### D. Component Library

**Core UI Elements:**

1. **Mode Indicator Card**
   - Large, full-width status card at top
   - Shows current mode: "Ready" / "Calibrating" / "Finding"
   - Animated pulse effect when active
   - Color-coded by mode (Primary/Success/Alert)

2. **Voice Control Button**
   - Circular, 120px diameter
   - Centered microphone icon (80px)
   - Ripple effect on activation
   - Visual waveform animation during listening

3. **Object List Cards**
   - Stacked cards showing stored objects
   - Large text (24px) with object name
   - Timestamp in lighter text
   - Swipe-to-delete functionality
   - Touch target: full card width, minimum 80px height

4. **Camera Viewfinder**
   - Full-screen overlay during calibration
   - Crosshair indicator at center
   - Semi-transparent status bar overlay
   - Clear "Tap to confirm location" instruction

**Navigation:**
- Bottom navigation bar with 3 large icons
  - Home/Ready (house icon)
  - Calibrate (plus-circle icon)
  - Objects (list icon)
- Each nav item: 64px height, icon + label

**Forms:**
- No traditional text input (voice-only interface)
- Toggle switches for settings: minimum 56px touch target
- Large confirmation buttons spanning full width

**Data Displays:**
- Object list with sort/filter options
- Recent objects at top
- Visual indicators for object categories (if implemented later)

**Overlays:**
- Voice command modal: full-screen with blur backdrop
- Real-time transcription display during speech recognition
- Confirmation dialogs with large "Yes/No" buttons (80px height each)

### E. Interaction & Animation

**Use animations sparingly and purposefully:**

1. **Voice Activation:** Pulsing ring around microphone button (1s cycle)
2. **Mode Transitions:** 300ms fade between states
3. **Haptic Feedback:** Coordinate with visual feedback for calibration confirmation
4. **Loading States:** Simple spinner, no complex animations

**Critical: All animations must be pausable and respect prefers-reduced-motion**

---

## Screen-Specific Guidelines

### Home Screen
- Large centered voice button
- Mode indicator card above button
- Quick stats: "X objects stored"
- Minimal text, maximum clarity

### Calibration Mode
- Camera viewfinder overlay
- Voice prompt: "Say object name and touch location"
- Visual confirmation (green checkmark) when object stored
- Auto-return to home after success

### Object List
- Scrollable list of stored objects
- Search bar at top (voice-activated)
- Each card shows: Name, Date Added, Delete option
- Empty state: "No objects yet. Start calibrating!"

### Finding Mode
- Full-screen directional indicator
- Large arrow showing hand direction (left/right)
- Distance indicator (if using camera positioning)
- Object name displayed prominently

---

## Accessibility Features (Non-Negotiable)

- Voice announcement for every screen change
- Screen reader optimization for all interactive elements
- High contrast mode toggle in settings
- Extra-large text option (120% scale)
- Vibration patterns match visual feedback
- No critical information conveyed by color alone
- All buttons have text labels + icons
- Focus indicators clearly visible (4px outline)

---

## Images

**No hero images.** This is a utility app where function > form. All visuals are functional UI elements:
- Microphone icon for voice input
- Directional arrows for guidance
- Simple icons for navigation
- Camera viewfinder (functional, not decorative)