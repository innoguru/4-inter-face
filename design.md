# FourFits App — Mobile Interface Design

## App Concept
A gamified digital twin builder for early-stage startup founders. The user progressively fills in startup parameters across the Four Fits (BMF, CBF, PCF, PMF), sees real-time scores, runs simulations, and earns badges/levels. A Knowledge Context Layer auto-captures learnings into 5 entity slots.

## Color Palette
- **Primary**: #6C5CE7 (electric purple — innovation, ambition)
- **Secondary/Accent**: #00D2D3 (teal — growth, clarity)
- **Success**: #00B894 (green — achievement)
- **Warning**: #FDCB6E (gold — badges, points)
- **Error**: #FF6B6B (coral red)
- **Background Light**: #F8F9FE
- **Background Dark**: #0F0F1A
- **Surface Light**: #FFFFFF
- **Surface Dark**: #1A1A2E
- **Foreground Light**: #1A1A2E
- **Foreground Dark**: #F0F0F5
- **Muted Light**: #8E8EA0
- **Muted Dark**: #6C6C80

## Screen List & Layout

### Tab 1: Dashboard (Home)
- **Top**: Startup name + current archetype badge (Pony/Centaur/Pegasus/Unicorn) with animated icon
- **Center**: Circular composite score gauge (0–100) with 4 quadrant arcs for BMF/CBF/PCF/PMF
- **Below gauge**: 4 horizontal fit cards (BMF, CBF, PCF, PMF) each showing score bar + rating label
- **Bottom section**: Current level progress bar, XP counter, streak counter
- **Quick actions**: "Run Simulation" button, "Update Fits" button

### Tab 2: Digital Twin
- **Top**: "Your Digital Twin" header with scenario selector dropdown
- **Section 1**: Four Fits input forms — expandable accordion for each fit (BMF, CBF, PCF, PMF) with sliders and number inputs
- **Section 2**: Real-time score preview as user adjusts inputs
- **Section 3**: "Run Simulation" button → shows Monte Carlo distribution chart + sensitivity tornado
- **Section 4**: Regression insights — top drivers bar chart

### Tab 3: Knowledge
- **Top**: "Knowledge Base" header
- **5 Entity cards** in a vertical list: Customer, Market, Product, GTM, Business
- **Each entity card**: Shows 4 slots (numbered 1–4) with preview text, last-updated timestamp
- **Tap entity** → Entity detail screen with full slot contents, edit capability
- **Auto-capture indicator**: Pulsing dot when new knowledge is being auto-detected from user interactions

### Tab 4: Achievements
- **Top**: User level badge + total XP + current streak
- **Section 1**: Startup Tier badge (Pony → Centaur → Pegasus → Unicorn) with progress to next tier
- **Section 2**: Customer Archetype badge (Flies → Mice → Rabbits → Moose → Elephants) based on ARPU/customer config
- **Section 3**: Four Fits mastery badges — one per fit, earned at score thresholds (Bronze ≥0.3, Silver ≥0.55, Gold ≥0.75, Platinum ≥0.90)
- **Section 4**: Activity badges — First Simulation, Knowledge Guru (all slots filled), Streak Master (7 days), etc.

## Key User Flows

### Flow 1: Onboarding → First Score
1. User opens app → sees empty Dashboard with "Start Your Journey" prompt
2. Taps "Set Up Your Startup" → Digital Twin tab, BMF accordion opens
3. Enters ARPU, market size, capture % → BMF score appears live
4. Completes all 4 fits → Dashboard shows composite score
5. Earns "First Steps" badge + 50 XP

### Flow 2: Run Simulation
1. From Dashboard or Digital Twin, tap "Run Simulation"
2. App runs Monte Carlo (500 iterations) locally
3. Shows distribution histogram, mean/std, confidence interval
4. Shows sensitivity tornado chart — which input matters most
5. Earns 25 XP per simulation run

### Flow 3: Knowledge Auto-Capture
1. User updates a fit parameter (e.g., changes ARPU from $50 to $500)
2. System detects significant change, generates a ~2K character knowledge chunk
3. Chunk is auto-classified to an entity (e.g., "Business" for ARPU change)
4. Chunk is placed in the next available slot (or replaces oldest if all 4 full)
5. User sees notification: "Knowledge updated: Business Slot 2"
6. Earns 10 XP per knowledge capture

### Flow 4: Level Progression
- XP thresholds: Level 1 (0), Level 2 (100), Level 3 (300), Level 4 (600), Level 5 (1000), etc.
- Each level unlocks a title: Dreamer → Explorer → Builder → Founder → Visionary → Unicorn Hunter
- Startup tier badges based on configured ARR: Pony (<100K) → Centaur (100K–1M) → Pegasus (1M–10M) → Unicorn (10M+)

## Customer Archetype Visual System
- **Flies** 🪰: ARPU $1–$20, need 10M+ customers → tiny buzzing icon
- **Mice** 🐭: ARPU $20–$500, need 500K customers → small mouse icon
- **Rabbits** 🐰: ARPU $500–$5K, need 50K customers → rabbit icon
- **Moose** 🫎: ARPU $5K–$50K, need 5K customers → moose icon
- **Elephants** 🐘: ARPU $50K+, need 500 customers → elephant icon

## Startup Tier Badge System
- **Pony** 🐴: <100K ARR, <$1M valuation
- **Centaur** 🏇: 100K–1M ARR, $1M–$10M valuation
- **Pegasus** 🦄✨: 1M–10M ARR, $10M–$100M valuation
- **Unicorn** 🦄: 10M+ ARR, $100M+ valuation
