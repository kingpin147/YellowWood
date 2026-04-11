# YellowWood UI Element Registry (Final MVP Spec)

This registry is based on the `triage prefs spec.docx` (Migration Map) and defines the exact hierarchy and IDs for the Wix build.

## 🏗️ Structure Hierarchy
- `#triagePreferencesSection`: Main Page Section
- `#shellContainer`: Outer shell
- `#masterVerticalStack`: Master vertical stack
- `#universalBlock`: Universal Filters (Mandate Header + Shared Prefs)
- `#minorityBlock`: Minority Family Container (Conditional)
- `#controlBlock`: Control Family Container (Conditional)
- `#submissionBlock`: Footer Overlay / Save Block

---

## 🌍 Universal Block (`#universalBlock`)
*These fields are shared or independent of deal type.*

### 1. Header / Setup
- `#fundThesisNameText`: Thesis Name (Label: "Thesis Name")
- `#preferredDealTypes`: Selection Tags (Launch list: 7 Minority + Control values)
- `#minimumMatchThresholdSlider`: Slider
- `#autoSuppressLowMatchDealsSwitch`: Switch

### 2. Mandatory Filters
- `#stages`: Selection Tags (Conditional: Only show if Minority selected)
- `#hardStopCompanyLocation`: Selection Tags (Geography)
- `#sectorsTags`: Selection Tags
- `#hardStopMinRevenue`: Text Input (Currency)
- `#hardStopMaxRevenue`: Text Input (Currency)
- `#hardStopMinEBITDA`: Text Input (Currency) (Conditional: Only show if Control selected)
- `#minimumCheckSize`: Text Input (Currency)

### 3. Universal Preferences
- `#targetHoldTimes`: Dropdown
- `#ownershipTarget`: Slider
- `#targetMOIC`: Text Input
- `#targetIRR`: Text Input
- `#leadOrCoLead`: Switch
- `#teamAttributes`: Selection Tags (Team / Founder signals)
- `#defensibility`: Selection Tags
- `#gtm`: Selection Tags
- `#businessModels`: Selection Tags
- `#profitabilityPreference`: Dropdown/Tags (Enum: Not a boolean switch)
- `#ruleOf40`: Text Input/Slider (Preference)

---

## 💎 Minority Module Block (`#minorityBlock`)
*Container for Minority-specific underwriting mechanics. Collapsed by default.*

- `#minorityStack`: Internal vertical stack
- `#requiredProtectionFeaturesTags`: Minority Structured (Appendix B)
- `#allowedSellerTypesTags`: Minority Secondary (Appendix B)
- `#pricingBasisTags`: Minority Primary (Appendix B)
- `#boardPreferenceTags`: Board/Observer Preference
- `#proRataRightsTags`: Pro-Rata Rights Preference
- `#safeCapRequired`: Switch (Toggle for SAFE Valuation field)
- `#safeMaxValuationCap`: (Nested inside safe container)

---

## 📈 Control Module Block (`#controlBlock`)
*Container for Control-specific underwriting mechanics. Collapsed by default.*

- `#controlStack`: Internal vertical stack
- `#enterpriseValueText`: Text Input (Currency)
- `#coverageMetricTags`: Coverage Metric checklist (Appendix B)
- `#sellerRolloverPreferenceTags`: Rollover checklist
- `#sellerStayOnPreferenceTags`: Stay-on checklist
- `#managementTransitionReadinessTags`: Transition checklist
- `#businessQualityTags`: Quality checklists
- `#complexityAppetiteTags`: Complexity appetite checklists

---

## 💾 Submission Block (`#submissionBlock`)
*Thesis-wide overlays and save button.*

- `#impactLens`: Selection Tags
- `#nuanceNotes`: Text Box (Long Text)
- `#triageSaveButton`: Button
- `#triageSetupDs`: Dataset
