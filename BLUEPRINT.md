# YellowWood Triage: UI Blueprint (Revised MVP)

This document serves as the final blueprint for the Triage Preferences layout. Use these IDs in the Wix Editor to ensure logic synchronization.

## 1. Structure Hierarchy
- **Section**: `#currentTriageSection`
- **Shell**: `#triageShellContainer`
- **Master Vertical Stack**: `#triageVerticalStack`

---

## 2. Top Shared Module (`#topSharedContainer`)
| Label | Element ID | Component Type | Notes |
| :--- | :--- | :--- | :--- |
| Mandate Filters | `#headerTitleText` | Text | Title |
| Helper Text | `#headerHelperText` | Text | Helper copy |
| Fund / Thesis Name | `#fundThesisNameText` | Text Input | |
| Min Match Threshold | `#minimumMatchThresholdSlider` | Slider | |
| Auto Suppress | `#autoSuppressToggle` | Switch | |
| **Preferred Deal Types** | `#preferredDealTypes` | Selection Tags | **Minority + Control Only** |

### Shared Screeners (Universal)
- **Geography**: `#hardStopCompanyLocation` (Selection Tags)
- **Min Revenue**: `#hardStopMinRevenue` (Currency)
- **Max Revenue**: `#hardStopMaxRevenue` (Currency)
- **Min EBITDA**: `#hardStopMinEBITDA` (Inside `#minEbitdaContainer`)
- **Min Cap Deployed**: `#minimumCheckSize`
- **Sectors**: `#sectorsTags`
- **Target Markets**: `#targetMarkets`
- **Target Hold Time**: `#targetHoldTimes`
- **Target IRR**: `#targetIRR` (Percent)
- **Target MOIC**: `#targetMOIC` (Decimal)

---

## 3. Minority Module (`#minorityContainer`)
- **Main Stack**: `#minorityStack`
- **Header**: `#minorityHeaderText`

### Minority Fields
- **Stages**: `#stages` (Selection Tags)
- **Ownership Entry**: `#ownershipTarget` (Label: "Min Ownership at Entry")
- **Profitability**: `#profitabilityPreference` (Dropdown)
- **Rule of 40**: `#ruleOf40` (Toggle/Select)
- **Board Preference**: `#boardObserverPreference`
- **Pro-Rata**: `#proRataPreference`
- **Founder Signals**: `#teamFounderSignals` (Checkbox Group)
- **GTM**: `#gtmTags`
- **Defensibility**: `#defensibilityTags`
- **Business Models**: `#businessModels`

### Minority Sub-Boxes (Conditional)
- **SAFE/Note Box** (`#minoritySafeNoteContainer`):
    - `#safeCapRequired` (Toggle)
    - `#safeMaxValuationCap` (Inside `#safeMaxValuationCapContainer`)
    - `#safeMinimumDiscountPercent`
- **Primary Equity Box** (`#minorityPrimaryContainer`):
    - `#primaryMaxValuation` (Currency)
- **Structured Box** (`#minorityStructuredContainer`):
    - `#structuredMinimumPreferredReturnPercent`
    - `#structuredProtectionTerms`
- **Secondary Box** (`#minoritySecondaryContainer`):
    - `#secondaryMinimumDiscountPercent`
    - `#secondaryMaximumSecondaryMixPercent`

---

## 4. Control Module (`#controlContainer`)
- **Main Stack**: `#controlStack`
- **Header**: `#controlHeaderText`

### Control Fields
- **Enterprise Value Min**: `#ev_min` (Currency)
- **Enterprise Value Max**: `#ev_max` (Currency)
- **Control Requirement**: `#controlRequirement` (Threshold)
- **Seller Stay-On**: `#sellerStayOnPreference`
- **Management Bench**: `#managementBench`
- **Business Quality**: `#businessQuality`
- **Complexity**: `#complexityAppetite`

### Control Sub-Boxes (Conditional)
- **Leverage Box** (`#controlLeverageContainer`):
    - `#maxDebtEBITDA` (Decimal)
    - `#minimumCoverage` (Decimal)
- **Recap Box** (`#controlRecapContainer`):
    - `#recapMinimumSellerRolloverPercent`
    - `#recapMaximumLiquidityMixPercent`

---

## 5. Bottom Actions (`#bottomActionsContainer`)
- **Impact Lens**: `#impactLens`
- **Nuance / Notes**: `#nuanceNotes` (Text Area)
- **Save Action**: `#saveSetup` (Button)
- **Dataset**: `#triageSetupDs`
