# Project Structure

```
voyagr/
├── public/
│   ├── favicon.ico
│   ├── manifest.json
│   └── robots.txt
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── ui/                    # Shadcn UI components
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── input.tsx
│   │   │   └── ...
│   │   ├── BottomSheet.tsx        # Reusable bottom sheet modal
│   │   ├── CategoryBadge.tsx      # Expense category badges
│   │   ├── EventSheet.tsx         # Add event form
│   │   ├── FamilyAvatar.tsx       # Family/member avatars
│   │   ├── InsightsSheet.tsx      # Analytics dashboard
│   │   ├── MemberSheet.tsx        # Add member form
│   │   ├── QuickActions.tsx       # FAB quick action menu
│   │   ├── QuickExpenseSheet.tsx  # Quick expense entry
│   │   ├── SettlementFlow.tsx     # Who pays whom visualization
│   │   └── TripCard.tsx           # Trip list card
│   ├── contexts/
│   │   ├── CurrencyContext.tsx    # Currency state management
│   │   └── ThemeContext.tsx       # Theme state management
│   ├── hooks/
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   ├── lib/
│   │   ├── db.ts                  # IndexedDB operations
│   │   ├── pdf-export.ts          # PDF generation
│   │   ├── settlements.ts         # Settlement calculations
│   │   └── utils.ts
│   ├── pages/
│   │   ├── Index.tsx              # Home/Trip list
│   │   ├── NewTrip.tsx            # Create trip
│   │   ├── TripSetup.tsx          # Add families/members
│   │   ├── TripDetail.tsx         # Trip dashboard
│   │   ├── Settings.tsx           # App settings
│   │   └── NotFound.tsx
│   ├── App.tsx                    # Main app with routing
│   ├── index.css                  # Design system tokens
│   ├── main.tsx                   # Entry point
│   └── vite-env.d.ts
├── index.html
├── tailwind.config.ts
├── vite.config.ts
├── package.json
├── README.md
├── Structure.md
└── Setup.md
```
