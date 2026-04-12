# YellowWood UI Element Registry (Revised MVP Spec)

This registry is based on the `triage_prefs_spec_revised_mvp_minority_control.docx` (Migration Map) and defines the exact hierarchy, Stacks, and IDs for the Wix build.

## 🏗️ Structure Hierarchy
- `#triagePreferencesSection`: Main Page Section
- `#shellContainer`: Outer shell
- `#masterVerticalStack`: Master vertical stack
- `#topSharedContainer`: Top Shared Filters Container
- `#minorityContainer`: Minority Family Container (Conditional)
- `#controlContainer`: Control Family Container (Conditional)
- `#bottomActionsContainer`: Footer / Submission Container
- `#triageSetupDs`: Dataset (triageProfiles)

---

## 🌍 Top Shared Block (`#topSharedContainer`)
*Owned by `#topSharedStack`. Singleton wide gates.*

### 1. Header & Primary Gate
- `#headerTitleText`: "Mandate Filters" header
- `#headerHelperText`: Helper text
- `#rowNameAndControlsStack`: Internal horizontal stack
    - `#fundThesisNameText`: Text Input (Fund / Thesis Name)
    - `#minimumMatchThresholdSlider`: Slider (Minimum Match Threshold)
    - `#autoSuppressToggle`: Switch (Auto Suppress Low-Match Deals)
- `#preferredDealTypes`: Selection Tags (Preferred Deal Types)

### 2. Company Universe (`#rowCompanyUniverseStack`)
- `#hardStopCompanyLocation`: Selection Tags (Company Geography)
- `#hardStopMinRevenue`: Text Input (Minimum Revenue)
- `#hardStopMaxRevenue`: Text Input (Maximum Revenue)

### 3. Economics (`#rowSharedEconomicsStack`)
- `#minEbitdaContainer`: Micro-wrapper for EBITDA (Collapses for non-control)
    - `#hardStopMinEBITDA`: Text Input (Minimum EBITDA)
- `#minimumCheckSize`: Text Input (Minimum Capital Deployed)

### 4. Taxonomy & Full Row
- `#sectorsTags`: Selection Tags (Sectors)
- `#targetMarkets`: Selection Tags (Target Markets)

### 5. Returns (`#rowReturnsStack`)
- `#targetHoldTimes`: Dropdown (Target Hold Time)
- `#targetIRR`: Text Input (Target IRR)
- `#targetMOIC`: Text Input (Target MOIC)

---

## 💎 Minority Module Block (`#minorityContainer`)
*Owned by `#minorityStack`. Collapsed by default.*

### 1. Core Minority
- `#minorityHeaderText`: "Minority Preferences" header
- `#stages`: Selection Tags (Stages)
- `#minorityCoreRowStack`:
    - `#ownershipTarget`: Slider (Ownership Target)
    - `#profitabilityPreference`: Dropdown/Tags (Profitability Preference)
    - `#ruleOf40`: Text Input (Rule of 40)
- `#teamFounderSignals`: Selection Tags (Team / Founder Signals)
- `#gtmTags`: Selection Tags (GTM)
- `#defensibilityTags`: Selection Tags (Defensibility)
- `#businessModels`: Selection Tags (Business Models)

### 2. Conditional Sub-Containers
- `#minoritySafeNoteContainer`: (SAFE/Note)
    - `#safeCapRequired`: Switch
    - `#safeMaxValuationCap`: Text Input
    - `#safeMinimumDiscountPercent`: Text Input
- `#minorityPrimaryContainer`: (Primary Equity)
    - `#primaryMaxValuation`: Text Input
    - `#boardObserverPreference`: Selection Tags
    - `#proRataPreference`: Selection Tags
- `#minorityStructuredContainer`: (Structured Equity)
    - `#structuredMinimumPreferredReturnPercent`: Text Input
    - `#structuredProtectionTerms`: Selection Tags
- `#minoritySecondaryContainer`: (Secondaries)
    - `#secondaryMinimumDiscountPercent`: Text Input
    - `#secondaryMaximumSecondaryMixPercent`: Text Input

---

## 📈 Control Module Block (`#controlContainer`)
*Owned by `#controlStack`. Collapsed by default.*

### 1. Core Control
- `#controlHeaderText`: "Control Preferences" header
- `#controlCoreRowStack`:
    - `#enterpriseValueText`: Text Input (Enterprise Value)
    - `#controlRequirement`: Selection Tags
    - `#sellerStayOnPreference`: Selection Tags
- `#managementBench`: Selection Tags (Management Bench / Transition Readiness)
- `#businessQuality`: Selection Tags (Business Quality)
- `#complexityAppetite`: Selection Tags (Complexity Appetite)

### 2. Conditional Sub-Containers
- `#controlLeverageContainer`: (LBO/Recap)
    - `#maxDebtEBITDA`: Text Input (Max Debt / EBITDA)
    - `#minimumCoverage`: Text Input (Minimum Coverage)
- `#controlRecapContainer`: (Recap)
    - `#recapMinimumSellerRolloverPercent`: Text Input
    - `#recapMaximumLiquidityMixPercent`: Text Input

---

## 💾 Submission Block (`#bottomActionsContainer`)
*Owned by `#bottomActionsStack`.*

- `#impactLens`: Selection Tags
- `#nuanceNotes`: Text Box (Long Text)
- `#saveSetup`: Button (Save Setup)
