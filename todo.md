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
- [ ] Create load bank test form that opens when START is clicked
- [ ] Create unit check-in form based on workbook setup sheet
- [ ] Implement auto-save for load bank test form
- [ ] Implement auto-save for unit check-in form
- [ ] Link forms to scheduled units for data persistence
- [x] Add Generator Source asset number field to units table (format: "UNIT-91800")
