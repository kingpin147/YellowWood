# YellowWood UI Element Registry

This registry lists all $w element selectors used across the Triage Mega-Screen and Master Page.

## 🏢 Global Elements
   $w('#menu3')   — Main Navigation Menu
   $w('#triageSetupDs')   — Triage Profiles Dataset
   $w('#saveSetup')   — Secondary / Global Save Identifier

## 🏁 Header & General Logic
   $w('#fundThesisNameText')   — Fund / Thesis Name Input
   $w('#preferredDealTypes')   — Selection Tags for Strategy (e.g., Minority, Control)
   $w('#minimumMatchThresholdSlider')   — Match Logic Slider
   $w('#autoSuppressLowMatchDealsSwitch')   — Auto-Suppress Toggle

## 🌍 Universal filters (Canonical)
   $w('#hardStopCompanyLocation')   — Geographic Selection Tags
   $w('#sectorsTags')   — Sector Selection Tags
   $w('#hardStopMinRevenue')   — Revenue Floor (Smart Format)
   $w('#hardStopMaxRevenue')   — Revenue Ceiling (Smart Format)

## 📦 Main Containers (Visibility)
   $w('#minorityContainer')   — Family container for Minority deals
   $w('#controlContainer')   — Family container for Control deals
   $w('#realEstateContainer')   — Family container for Real Estate deals
   $w('#creditContainer')   — Family container for Private Credit deals

## 💎 Minority Strategy Module
   $w('#stages')   — Deal Stage Selection Tags (Minority-only)
   $w('#minimumCheckSize')   — Smart Format Input for Check Size
   $w('#ownershipTarget')   — Percentage Input for Ownership Max
   $w('#minoritySafeNoteContainer')   — Sub-container for SAFEs
   $w('#safeCapRequired')   — Toggle for Cap logic
   $w('#safeMaxValuationCapContainer')   — Internal Sub-container for Cap Amount
   $w('#safeMaxValuationCap')   — Smart Format for Cap Amount
   $w('#safeMinimumDiscountPercent')   — Percentage Input for Discount
   $w('#minorityPrimaryContainer')   — Sub-container for Primary Equity
   $w('#primaryMaxValuation')   — Smart Format Input
   $w('#minorityStructuredContainer')   — Sub-container for Structured Equity
   $w('#structuredMinimumPreferredReturnPercent')   — Percentage Input
   $w('#minoritySecondaryContainer')   — Sub-container for Secondaries
   $w('#secondaryMinimumDiscountPercent')   — Percentage Input
   $w('#secondaryMaximumSecondaryMixPercent')   — Percentage Input

## 📈 Control Strategy Module
   $w('#hardStopMinEBITDA')   — Smart Format Floor (Control-only)
   $w('#enterpriseValueText')   — Smart Format Input
   $w('#controlLeverageContainer')   — Sub-container for LBO/Buyout logic
   $w('#controlRecapContainer')   — Sub-container for Recap logic
   $w('#recapMinimumSellerRolloverPercent')   — Percentage Input
   $w('#recapMaximumLiquidityMixPercent')   — Percentage Input

## 🏗️ Real Estate Module
   $w('#reEquityContainer')   — Sub-container for Equity / JV
   $w('#rePreferredContainer')   — Sub-container for Preferred Equity / Mezz
   $w('#reDebtContainer')   — Sub-container for Senior Debt
