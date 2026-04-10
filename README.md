# YellowWood Project Scope

YellowWood is a high-end, consultative investment platform built on Wix Studio/Velo. Unlike a self-serve SaaS, it provides a tailored experience for specific actors (prospects, admins, members, and external submitters) focused on deal screening and investment matchmaking.

## Core Philosophy
- **Consultative, Not SaaS**: Every user is high-touch. Onboarding is a manual, post-sale process.
- **Strict Separation**: Public visitors should never accidentally gain product access.
- **Tracking-Centric**: Every major interaction is tracked via backend webhooks to a CRM/Make system.

## Actors & Roles
| Actor | Role | Interaction Surface |
| :--- | :--- | :--- |
| **Public Prospect** | High-net-worth individual or firm exploring the service. | Public site, "Request a Consult" form. |
| **Internal Admin/Operator** | Manages the platform and onboarding. | Wix/Airtable/Make/GPT backend. |
| **Approved Partner/Member** | The "customer" who uses the platform to screen deals. | Dashboard, Triage Preferences, Deal Activity. |
| **External Company/Submitter** | Typically bankers/brokers submitting deals. | Submission forms (handled by backend owner). |

## System Architecture
The project is split into two distinct ownership layers:
1. **Frontend (Wix Developer)**: 
   - UI/UX in Wix Studio.
   - Frontend page logic and form handling.
   - Member access control and state management.
   - Data collection hooks (`wix-data`) to initiate backend flows.
2. **Backend (Owner - External)**:
   - Make.com for workflow automation.
   - Airtable/CRM for data storage and relationship management.
   - GPT for deal analysis and natural language processing.

## Primary Workflows

### 1. Public to Member Conversion
- **Entry**: Public site visitors view branding and "Request a Consult".
- **Tracking**: "Request a Consult" button clicks and form starts are tracked.
- **Conversion**: Prospects are manually vetted and provisioned as members by the internal team.

### 2. Triage Preferences ("Mega-Screen")
The central component of the member experience. A high-complexity form that allows members to define their "Investment Thesis" across four primary families:
- **Minority/Early Stage** (SAFE, Primary, Secondary)
- **Control/Buyout** (LBO, Recap)
- **Real Estate** (Equity/JV, Senior Debt)
- **Private Credit** (Unitranche, Mezzanine)

This screen uses dynamic containers and conditional logic to prevent data duplication while capturing granular underwriting preferences.

### 3. Deal Screening & Activity
- **Upload**: Members can upload "Deal Screens" for analysis.
- **Processing**: The backend (Make/GPT) processes the upload against the member's Triage Preferences.
- **Communication**: Members receive a "Triage Card" via email/dashboard to take actions:
  - **Pass**: Notify the submitter if appropriate.
  - **Monitor**: Flag for tracking.
  - **Invite**: Automated/Manual introduction flow.
  - **Analyze Yourself**: Native PDF viewing and data extraction.

## Technical Milestones
- [x] Initial Project Setup & Folder Structure
- [x] "Request a Consult" form tracking logic
- [x] Basic Member Signup & Dashboard
- [/] Triage Preferences Mega-Screen Implementation
- [ ] Automated Communication (Welcome, Pass, Invite flows)
- [ ] Deal Activity Tracking & Reporting
