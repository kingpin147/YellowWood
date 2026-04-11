# YellowWood UI Element Registry

This registry lists all $w element selectors used across the Triage Mega-Screen.

## 🏁 Mandate Filters (y1)
- `#fundThesisNameText`: Text Input
- `#preferredDealTypes`: Selection Tags
- `#minimumMatchThresholdSlider`: Slider (0-100)
- `#autoSuppressLowMatchDealsSwitch`: Switch

## 🌍 Universal Filters (y2-y6)
- `#hardStopCompanyLocation`: Selection Tags (Geographies)
- `#sectorsTags`: Selection Tags
- `#hardStopMinRevenue`: Text Input (Currency)
- `#hardStopMaxRevenue`: Text Input (Currency)
- `#targetMarkets`: Selection Tags (y6)
- `#impactLens`: Selection Tags (y6)
- `#nuanceNotes`: Text Box (y5)
- `#leadOrCoLead`: Switch (y5)

## 📦 Main Family Containers
- `#minorityContainer`: Grouping for all Minority fields (y2-y3)
- `#controlContainer`: Grouping for all Control fields (y4, y8)
- `#realEstateContainer`: Grouping for all Real Estate fields (y4, y8)
- `#creditContainer`: Grouping for all Private Credit fields (y9)

## 💎 Minority Module (y2-y3)
- `#stages`: Selection Tags
- `#minimumCheckSize`: Text Input (Currency)
- `#ownershipTarget`: Slider (y3)
- `#targetHoldTimes`: Dropdown (y3)
- `#targetMOIC`: Text Input (Decimal)
- `#targetIRR`: Text Input (Percent)
- `#teamAttributes`: Selection Tags (y3)
- `#gtm`: Selection Tags (y3)
- `#defensibility`: Selection Tags (y4)
- `#businessModels`: Selection Tags (y4)

### Nested Minority Sub-Boxes (y7)
- `#minoritySafeNoteContainer`: (Contains `#safeMaxValuationCap`, `#safeMinimumDiscountPercent`)
- `#minorityPrimaryContainer`: (Contains `#primaryMaxValuation`)
- `#minorityStructuredContainer`: (Contains `#structuredMinimumPreferredReturnPercent`)
- `#minoritySecondaryContainer`: (Contains `#secondaryMinimumDiscountPercent`, `#secondaryMaximumSecondaryMixPercent`)

## 📈 Control Module (y4, y8)
- `#hardStopMinEBITDA`: Text Input (Currency)
- `#enterpriseValueText`: Text Input (Currency)
- `#minEBITDAMargin`: Text Input (Percent)
- `#controlLeverageContainer`: (Contains `#maxDebtEBITDA`, `#minCoverage`)
- `#controlRecapContainer`: (Contains `#recapMinimumSellerRolloverPercent`, `#recapMaximumLiquidityMixPercent`)

## 🏗️ Real Estate Module (y4, y8)
- `#reStrategy`: Dropdown (y4)
- `#reEquityContainer`: (Equity/JV specific box)
- `#rePreferredContainer`: (Pref Equity box)
- `#reDebtContainer`: (Senior Debt box)

## 💰 Private Credit Module (y9)
- `#creditContainer`: (Main grouping for PC fields)
- `#pcFacilitySize`: Text Input
- `#pcTargetYield`: Text Input
- `#pcMaxLeverage`: Text Input

## 💾 Submission
- `#saveSetup`: Button (Actual Save trigger)
- `#triageSetupDs`: Dataset

