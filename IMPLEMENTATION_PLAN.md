# Implementation Plan: YellowWood Platform

This document outlines the phased implementation strategy for the YellowWood investment platform, as defined by the technical flow and layout specifications.

## Phase 1: Foundation & Access Control (Status: In Progress)
- [x] **Project Scoping**: Define actors and architecture ([README.md](file:///d:/nouman%20wix%20code/YellowWood/README.md)).
- [/] **Menu Logic**: Map `#menu3` elements. (Verified structure in `masterPage.js`)
- [NEW] **Passwordless Login**: Implement frontend logic for `myGenerateSessionTokenFunction` in `login.js`.
- [ ] **Tracking Hooks**: Implement background tracking for "Request a Consult" and "Member Login" milestones.
- [ ] **Onboarding Lockdown**: Ensure public visitors cannot bypass vetting to access `/dashboard`.

## Phase 2: Triage Preferences Mega-Screen
**Status**: Visual components verified via screenshots. Logic required to bind containers.

### 2.1 Logic & Connectivity
- **Container Binding**: Connect `#minorityContainer`, `#controlContainer`, `#realEstateContainer`, and `#privateCreditContainer` to the `dealTypes` selection tags.
- **Dynamic Show/Hide**: Implement logic to toggle parent containers based on the active selection in "Preferred Deal Types".
- **Shared Field Binding**: Ensure the "Shared Top Area" fields are correctly bound to the `#triageSetupDs` dataset.

### 2.2 Functional Logic (`triagePreferences.js`)
- **Formatters**: Expand the parser/formatter utility to handle:
  - Currency ($2.5m -> 2,500,000).
  - Percentages (18% -> 18).
- **Active Family Validation**:
  - Only validate required fields within *revealed* containers.
  - Ensure "Save Setup" is disabled until requirements are met.
- **Database Mapping**: Direct mapping of the mega-screen fields to the `triageProfiles` collection.

## Phase 3: Deal Upload & Screening
- **Upload Flow (`triageUpload.js`)**: 
  - Association of `wixThesisId` and `wixMemberId` with every upload.
  - Multi-file handling (Primary Material + Marketing Materials).
- **Backend Bridge (`data.js`)**:
  - `afterInsert` hook to trigger Make.com webhooks with the correct JSON payload.
  - Error catching for failed webhook deliveries.

## Phase 4: Communications & Deal Activity
- **Triage Card Logic (`triageCard.js`)**:
  - State-based rendering of actions (Pass, Monitor, Invite, Analyze Yourself).
  - Redirect/Handling logic for "Invite" and "Pass" automated emails.
- **Deal Activity Log**:
  - Create a member-facing view to track their specific screen history and status updates.

## Technical Field Ownership Map
| Section | Key Fields to Implement |
| :--- | :--- |
| **Shared Top** | `thesisName`, `dealTypes`, `matchThreshold`, `companyGeography`, `sectors`, `minRevenue`, `maxRevenue`, `minEbitda` |
| **Minority** | `stages`, `initialCheckSize`, `ownershipTarget`, `roundRole`, `teamSignals`, `gtm`, `defensibility`, `businessModels`, `ruleOf40` |
| **Control** | `equityCheckSize`, `enterpriseValue`, `dealRole`, `maxDebtEbitda`, `minCoverage`, `sellerRollover`, `sellerStayOn`, `managementBench` |
| **Real Estate** | `reStrategy`, `assetType`, `assetGeography`, `equityTicket`, `loanTerm`, `targetIRR`, `targetCoupon`, `ltvLtc`, `dscr`, `debtYield` |
| **Private Credit** | `lenderRole`, `facilitySize`, `loanTenor`, `targetYield`, `amortization`, `maxLeverage`, `collateral`, `covenantStyle` |
| **Footer** | `impactLens`, `nuanceNotes` |

---
**Verification Requirement**: 
Any change to the frontend UI must be cross-referenced with the **"Full Layout Verbatim"** document to ensure exact field alignment.
