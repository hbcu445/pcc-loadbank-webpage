# PCC Load Bank Scheduler - Project TODO

## Core Features

- [x] Password authentication system (password: 'pcc')
- [x] Database schema for schedules, units, reports, and notes
- [x] Interactive calendar for February-March 2026
- [x] Block first week of February (Feb 2-6, 2026)
- [x] Dual time slots per day (8 AM and 1 PM)
- [x] Unit list table with all 21 generator units
- [x] Load bank assignment display (1250 Avtron Trailer - blue, 100 Simplex Suitcase - orange)
- [x] Technical specifications columns (kW, voltage, distance, etc.)
- [ ] Client scheduling interface
- [ ] Logistical notes fields (parking, security, ATS location, keys, contacts, foot traffic)
- [ ] Technician assignment feature
- [ ] Job status management (Scheduled/Confirmed, Job Finished buttons)
- [x] Drag-and-drop report upload area
- [x] Fillable load bank report form (based on Excel template)
- [ ] Auto-save functionality for report form
- [ ] PDF generation from completed reports
- [ ] Automated email submission to oliver@generatorsource.com
- [ ] Email subject line format: 'PCC Load Bank Report Site [Site Identifier]'
- [x] Rotating Bible verse display below banner
- [ ] Bible verses refresh every few minutes
- [x] Generator Source logo in header
- [x] PCC logo on report banner
- [x] 'Prepared for Pensacola Christian College' subtitle
- [x] 'Created with DaVinci.AI' logo in footer (lower-right)
- [x] Professional color scheme (Generator Source blue/yellow + PCC yellow/gold)
- [ ] Responsive design for all devices
- [ ] Visual identity research from www.pcci.edu and www.generatorsource.com

## Technical Implementation

- [ ] Set up database tables and relationships
- [ ] Copy branding assets to project
- [ ] Implement password protection middleware
- [ ] Build calendar component with date blocking
- [ ] Create unit data seeding script
- [ ] Implement report form with CrescentEmeraldGardens template structure
- [ ] Set up email service integration
- [ ] Configure PDF generation library
- [ ] Test all features end-to-end
- [ ] Save initial checkpoint

## User Requested Changes

- [x] Hide Saturdays and Sundays from calendar display (show only weekdays)
- [x] Fix deployment - ensure data files are included in build
- [x] Remove duplicate header from main layout
- [x] Add logout button in upper right corner
- [x] Add contact info (Louis Slaughter 850-982-3349) under PCC subtitle
- [x] Pre-populate calendar with all 21 units automatically scheduled
- [x] Add remove button on each unit tile in calendar to unschedule
- [x] Make 8 AM and 1 PM time slots clickable to open unit selection dialog
- [x] Implement drag-and-drop functionality for units within calendar
- [x] Create unscheduled units list/panel
- [x] Seed database with all 21 units from units.json

## New User Requests

- [x] Color-code time slot boxes (morning: light blue, afternoon: light yellow)
- [x] Fix duplicate unit entries - only show one unit per slot
- [x] Make unit numbers more visible with distinct colors
- [x] Ensure March 2026 is included in calendar
- [x] Add raindrop weather icon option to block rainy days
- [x] Implement schedule detail editor (click unit to edit notes, technician, status)
- [x] Connect report form to scheduled units with pre-fill
- [x] Add calendar export to Excel/PDF

## Additional Features - Tech Workflow

- [x] Add red "Issues/Follow-up Required" status option to schedule tiles
- [x] Add tech notes field to schedule detail panel for issue explanations
- [x] Add START button next to status in schedule detail panel
- [x] Create load bank test form that opens when START is clicked
- [x] Create unit check-in form based on workbook setup sheet
- [x] Implement auto-save for load bank test form
- [x] Implement auto-save for unit check-in form
- [x] Link forms to scheduled units for data persistence
- [x] Add Generator Source asset number field to units table (format: "UNIT-91800")

## Units Tab Restructure

- [x] Add status column with color-coded indicators (Not Scheduled, Scheduled, Passed, Passed with Issues, Failed/Aborted)
- [x] Implement form completion tracking (Setup Sheet complete, Load Bank Report complete)
- [x] Add completion badges/checkmarks to units table
- [x] Create actions column with quick access buttons (Schedule, View Details, View Setup Sheet, View Load Bank Report)
- [x] Add table sorting functionality (by status, last test date, unit number)
- [x] Add filter dropdown (by status, by load bank type)
- [x] Add search functionality for units
- [x] Add quick stats summary at top (units passed, need attention, not scheduled)
- [x] Implement "View Report" modal for completed setup sheets and load bank reports

## Unit Check-In Form Restructure

- [x] Remove customer information fields (will be added in background)
- [x] Add GS Unit# field to Technician & Service Information section
- [x] Restructure Generator Specifications section:
  - Change "Genset Location" to "Manufacturer"
  - Change "Hours" to "Run Hours"
  - Add "Engine Manufacturer" field
  - Reorder fields: kW, Voltage, Phase
- [x] Update Fuel Tank Information section:
  - Fuel Tank Type (Base Tank / Stand Alone)
  - Fuel Tank Manufacturer
  - Fuel Tank Size in Gallons
  - UL Listing
- [x] Update ATS Information section:
  - ATS Manufacturer
  - Model
  - ATS Rating in AMP
  - Voltage
  - Phase
  - 3 Pole or 4 Pole
  - NEMA Rating
  - Exerciser Setting
- [x] Add ATS 2 section with same fields as ATS 1

## Unit Check-In Form Simplification

- [x] Remove redundant fields (tech name, time in, time out - already captured in schedule detail)
- [x] Simplify to 3 identification fields: Customer Unit#, GS Unit#, Service Order#
- [x] Reorganize Generator block with proper order (no overlapping):
  - Manufacturer
  - Model
  - kW Rating
  - Engine Manufacturer
  - Engine Model
  - Engine Serial#
  - Voltage
  - Phase
  - Run Hours
- [x] Remove Environmental Conditions from Unit Setup Form
- [x] Add Environmental Conditions to Load Bank Report Form
- [x] Reorganize ATS1 and ATS2 blocks (neat, clean, no overlapping fields)
- [x] Add "Save Draft" button alongside Cancel and Save Setup Form

## PDF Generation & Email Automation

- [x] Install PDF generation library (jsPDF or similar)
- [x] Create PDF generation service for Load Bank Test reports
- [x] Include Generator Source and PCC branding in PDF reports
- [x] Format PDF with all test data, unit info, and tech notes
- [ ] Add "Generate & Email PDF" button to completed Load Bank Test forms
- [x] Implement email automation to oliver@generatorsource.com
- [x] Format email subject line as "PCC Load Bank Report Site [Unit Number]"
- [x] Attach PDF report to email
- [x] Include tech notes summary in email body
- [ ] Set up SMTP configuration with environment variables (SMTP_USER, SMTP_PASS)
- [ ] Update email service to use actual SMTP credentials
- [ ] Test email delivery with real SMTP server

## Reports History Dashboard

- [ ] Create new "Reports" tab in main navigation
- [ ] Build reports history table displaying all completed tests
- [ ] Add columns: Date, Unit Number, Technician, Test Result, Status
- [ ] Implement search functionality for reports
- [ ] Add date range filter
- [ ] Add technician filter dropdown
- [ ] Add unit filter dropdown
- [ ] Add test result filter (Passed/Failed)
- [ ] Add "View Report" button to open completed reports
- [ ] Add "Download PDF" button for each report
- [ ] Display report statistics (total tests, pass rate, etc.)
- [ ] Sort reports by date (newest first)

## Form Fixes and Updates (New)

- [x] Pre-fill Customer Unit# field with EG number from unit data
- [x] Fix ATS 1 Information section layout to prevent overlapping fields
- [x] Fix ATS 2 Information section layout to prevent overlapping fields
- [ ] Update Load Bank Test form with missing fields
- [ ] Verify all form fields are properly aligned and visible

## Load Bank Report Enhancements

- [x] Change "Fuel Type" field to "Voltage" in schedule details panel
- [x] Add setup info section at top of Load Bank Report (pull from Unit Check-In sheet)
- [x] Add "Amperage @ 1.0PF" field to Load Bank Report
- [x] Create detailed load step table with all required columns for each load step
- [x] Add Time field with auto-fill current time (24-hour HH:MM format) when clicked
- [x] Add Coolant Temp, Oil Press, Amb Temp columns
- [x] Add Phase/Neutral, Phase/Phase voltage columns
- [x] Add Phase A, Phase B, Phase C current columns
- [x] Add Freq Hz, kW Applied, % of Capacity columns
- [x] Add Comments column for each load step
- [x] Ensure all load steps (0%, 25%, 50%, 75%, 100%) have complete data entry rows

## Load Bank Report Header Layout

- [ ] Add Generator Source logo to left side of header
- [ ] Add PCC logo to right side of header with "Exclusively prepared for:" text
- [ ] Add "Load Bank Test Form" title in header
- [ ] Add Customer Information section with Site, Generator, Contact fields
- [ ] Add Start Hours and End Hours fields
- [ ] Add Model #, Serial #, Spec. # fields
- [ ] Add Engine and Date fields
- [ ] Reorganize Rated Voltage, KW Rating, Amperage @ 1.0 pf, Phase fields to match layout

## Load Test Checkpoint Changes

- [x] Change load test checkpoints from 0%, 25%, 50%, 75%, 100% to 0%, 20%, 40%, 60%, 80%
- [x] Update all load step rows in the table
- [x] Update percent capacity fields accordingly

## UI Improvements

- [x] Make Load Bank Test Form dialog full-screen to utilize entire display

## Admin Reports Page

- [x] Create AdminReports.tsx page component
- [x] Add reports listing with unit information
- [x] Implement filter by date range, unit, status
- [x] Add search functionality (unit number, location, technician)
- [x] Add sort options (date, unit, status)
- [x] Display report statistics (total tests, pass/fail ratio, monthly stats)
- [x] Add "View Report" button to open report in modal
- [x] Add "Download PDF" button for individual reports
- [x] Implement PDF generation with proper formatting
- [x] Add "Download All" button for batch download as ZIP
- [x] Add quick filter buttons (Recent, Failed, Pending Review)
- [x] Add visual status badges (Pass/Fail indicators)
- [x] Add "Reports" link to admin sidebar navigation
- [x] Secure page with admin-only access check
