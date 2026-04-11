# Implementation Plan - YellowWood Triage Finalization

This plan synchronizes the Velo logic with the current UI state (y1-y9) and the "Full Wants" verbatim spec.

## 🏁 Objectives
- **Dynamic Visibility**: Toggle 4 primary family containers and their nested subtype boxes.
- **Smart Formatting**: Currency ("2.5m" → "$2,500,000") and Percentage formatting for all mandate inputs.
- **Resilient Data Binding**: Ensure Sliders (Ownership Target) and Tags (Sectors) save correctly to the `triageProfiles` collection.

## 🗺️ UI Mapping (y1-y9)
- **Shared Area**: Thesis Name, Deal Types, Min Match, Auto Suppress, Geographies, Sectors, Revenue/EBITDA Floors.
- **Minority**: Stages, Check Size, Ownership (Slider), Hold Time, MOIC, IRR, Team Attributes, GTM, Defensibility, Business Models.
- **Control**: EV, EBITDA Margin, Leverage (Debt/EBITDA, Coverage), Recap (Rollover, Liquidity).
- **Real Estate**: Strategy Dropdown + nested Equity/Pref/Debt boxes.
- **Credit**: Unified PC container.

## 🛠️ Velo Implementation Tasks
- [ ] **Registry Sync**: Update `elementRegistry.md` with all y1-y9 IDs. (Completed)
- [ ] **Visibility Logic**: Refine `updateContainerVisibility()` in `triagePreferences.js` to handle new nested boxes.
- [ ] **Input Formatting**: Update `FORMATTED_FIELDS` array with missing currency/percent field IDs.
- [ ] **Validation Loop**: Ensure all required fields (Header + Universal) enable/disable the `#saveSetup` button.
- [ ] **Preview Bypass**: Verify `TEST_USER_ID` logic allows testing in Wix Preview mode.

## ✅ Verification
- **Test 1**: Verify "Control" selection expands the Control container.
- **Test 2**: Verify "RE Equity" selection expands the specific nested Sub-container.
- **Test 3**: Format "10m" and verify database value is 10,000,000.
Implementation Plan - Finalizing UI Layout (y1-y9 Sync)
This plan synchronizes the Velo logic with the current state of the manual UI construction (as seen in screenshots y1-y9) while ensuring adherence to the "Full Wants" spec.

User Review Required
IMPORTANT

Container Parent-Child Pairing: To make the visibility logic work (showing/hiding sections), you must drag the respective fields into their parent boxes in the Wix Editor. For example, drag "Stages" and "Minimum Check Size" inside the #minorityContainer. Slider vs Text: I noticed Ownership Target is a slider in y3. I will update the code to handle slider values (0-100) instead of parsing text for that specific field. ID Synchronization: I will update the code to use the specific IDs found in your current layout (e.g., #enterpriseValueText and #safeMaxValuationCap).

Proposed Changes
1. Element Registry Update
[MODIFY] elementRegistry.md(file:///d%3A/downloads%206-11-2025/yellowWood/elementRegistry.md)
Add missing IDs identified in y1-y9:
#teamAttributes (Selection Tags)
#gtm (Selection Tags)
#defensibility (Selection Tags)
#businessModels (Selection Tags)
#maxDebtEBITDA (Text Input)
#minCoverage (Text Input)
#reStrategy (Dropdown)
#minEBITDAMargin (Text Input)
2. Velo Logic Refinement
[MODIFY] triagePreferences.js(file:///d%3A/downloads%206-11-2025/yellowWood/triagePreferences.js)
FORMATTED_FIELDS: Add missing fields from y7 and y8 (e.g., #minEBITDAMargin, #maxDebtEBITDA).
Slider Handling: Modify populateFormattedFields and onBeforeSave to distinguish between sliders (numeric) and text inputs (currency/percent formatted).
Visibility Logic:
Update updateContainerVisibility().
Ensure #minorityContainer toggles all fields from y2/y3.
Ensure #reEquityContainer and #creditContainer are correctly targeted.
Validation:
Add the new required fields to the validateForm() checklist.
Verification Plan
Manual Verification (Wix Preview Mode)
The "Check Size" Test: Enter "1.5m" in #minimumCheckSize. Verify it formats to "$1,500,000".
The "Tying" Test: Uncheck "Minority" in the @preferredDealTypes tags. Verify the whole Minority section (Stages, check size, etc.) disappears.
The "Slider" Test: Move the Ownership Target slider and click Save. Verify the numeric value (e.g., 20) is saved correctly to the database.
The "Safe" Test: Toggle "SAFE/Note" and verify the #minoritySafeNoteContainer (with its 2 fields) appears as expected.