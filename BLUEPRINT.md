# YellowWood Triage: UI Blueprint (y1-y9 Final)

This document serves as the final blueprint for the Triage Mega-Screen layout. Use these IDs in the Wix Editor to ensure logic synchronization.

## 1. Mandate Filters (Header - y1)
| Label | Element ID | Component Type |
| :--- | :--- | :--- |
| Fund / Thesis Name | `#fundThesisNameText` | Text Input |
| Minimum Match Threshold | `#minimumMatchThresholdSlider` | Slider |
| Auto Suppress Low-Match | `#autoSuppressLowMatchDealsSwitch` | Switch |
| Preferred Deal Types | `#preferredDealTypes` | Selection Tags |

---

## 2. Universal / Shared Area (y2, y5, y6)
| Label | Element ID | Component Type |
| :--- | :--- | :--- |
| Geographies | `#hardStopCompanyLocation` | Selection Tags |
| Sectors | `#sectorsTags` | Selection Tags |
| Minimum Revenue | `#hardStopMinRevenue` | Text Input (Currency) |
| Maximum Revenue | `#hardStopMaxRevenue` | Text Input (Currency) |
| Target Markets | `#targetMarkets` | Selection Tags |
| Impact Lens | `#impactLens` | Selection Tags |
| Nuance | `#nuanceNotes` | Text Box |
| Lead or Co-Lead? | `#leadOrCoLead` | Switch |

---

## 3. Minority Module (`#minorityContainer` - y2, y3, y4)
| Label | Element ID | Component Type |
| :--- | :--- | :--- |
| Stages | `#stages` | Selection Tags |
| Minimum Check Size | `#minimumCheckSize` | Text Input (Currency) |
| Ownership Target | `#ownershipTarget` | Slider |
| Target Hold Time | `#targetHoldTimes` | Dropdown |
| Target MOIC | `#targetMOIC` | Text Input (Decimal) |
| Target IRR | `#targetIRR` | Text Input (Percent) |
| Team Attributes | `#teamAttributes` | Selection Tags |
| GTM | `#gtm` | Selection Tags |
| Defensibility | `#defensibility` | Selection Tags |
| Business Models | `#businessModels` | Selection Tags |

### Minority Sub-Boxes (y7)
- **SAFE/Note Box** (`#minoritySafeNoteContainer`): Contains `#safeMaxValuationCap`, `#safeMinimumDiscountPercent`.
- **Primary Equity Box** (`#minorityPrimaryContainer`): Contains `#primaryMaxValuation`.
- **Structured Box** (`#minorityStructuredContainer`): Contains `#structuredMinimumPreferredReturnPercent`.
- **Secondary Box** (`#minoritySecondaryContainer`): Contains `#secondaryMinimumDiscountPercent`, `#secondaryMaximumSecondaryMixPercent`.

---

## 4. Control Module (`#controlContainer` - y4, y8)
| Label | Element ID | Component Type |
| :--- | :--- | :--- |
| Enterprise Value | `#enterpriseValueText` | Text Input (Currency) |
| Minimum EBITDA Margin | `#minEBITDAMargin` | Text Input (Percent) |
| Max Debt / EBITDA | `#maxDebtEBITDA` | Text Input (Decimal) |
| Minimum Coverage | `#minCoverage` | Text Input (Decimal) |

### Control Sub-Boxes
- **LBO Box** (`#controlLeverageContainer`): Contains leverage-specific fields.
- **Recap Box** (`#controlRecapContainer`): Contains `#recapMinimumSellerRolloverPercent`, `#recapMaximumLiquidityMixPercent`.

---

## 5. Real Estate Module (`#realEstateContainer` - y4, y8)
- **Real Estate Strategy**: `#reStrategy` (Dropdown)
- **Equity/JV Box**: `#reEquityContainer`
- **Preferred Box**: `#rePreferredContainer`
- **Debt Box**: `#reDebtContainer`

---

## 6. Private Credit Module (`#creditContainer` - y9)
- Group all PC-specific inputs into this container.

---

## 7. Submission
- **Primary Save**: `#saveSetup` (Button)
- **Dataset**: `#triageSetupDs`
