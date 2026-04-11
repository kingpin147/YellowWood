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
