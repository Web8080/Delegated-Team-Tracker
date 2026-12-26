// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Deterministic demo data for Northgate Home Services (fictional).
// Connections: src/types.ts, src/store.tsx. Labelled as demo data in the UI.
import type { AppState } from './types';
import { addDays, mondayOf, todayIso } from './logic';

export function seedState(now = new Date()): AppState {
  const today = todayIso(now);
  const weekStart = mondayOf(now);
  const due = (days: number) => addDays(today, days);

  return {
    version: 1,
    company: 'Northgate Home Services',
    demo: true,
    currentWeekStart: weekStart,
    members: [
      { id: 'sarah', name: 'Sarah Whitfield', role: 'Managing Director', colour: '#0f766e' },
      { id: 'james', name: 'James Okafor', role: 'Operations Manager', colour: '#1d4ed8' },
      { id: 'priya', name: 'Priya Nair', role: 'Sales Lead', colour: '#b45309' },
      { id: 'tom', name: 'Tom Beckett', role: 'Field Services Manager', colour: '#7c3aed' },
      { id: 'emma', name: 'Emma Doyle', role: 'Customer Experience Lead', colour: '#be185d' },
      { id: 'liam', name: 'Liam Murphy', role: 'Finance Manager', colour: '#0e7490' },
      { id: 'aisha', name: 'Aisha Rahman', role: 'Marketing Manager', colour: '#a16207' },
      { id: 'dan', name: 'Dan Whitaker', role: 'People and Training Lead', colour: '#4d7c0f' },
    ],
    metrics: [
      // Capacity
      { id: 'm-jobs-booked', name: 'Jobs booked', category: 'Capacity', ownerId: 'james', unit: '', target: 420, direction: 'higher',
        values: [388, 402, 395, 410, 418, 405, 424, 431, 419, 436, 428, 441, 433] },
      { id: 'm-engineer-util', name: 'Engineer utilisation', category: 'Capacity', ownerId: 'tom', unit: '%', target: 85, direction: 'higher',
        values: [79, 81, 80, 83, 84, 82, 86, 85, 84, 87, 86, 85, 83] },
      { id: 'm-unfilled-slots', name: 'Unfilled appointment slots', category: 'Capacity', ownerId: 'james', unit: '', target: 12, direction: 'lower',
        values: [21, 19, 22, 18, 16, 17, 14, 15, 13, 12, 14, 11, 16] },
      // Demand
      { id: 'm-enquiries', name: 'New enquiries', category: 'Demand', ownerId: 'priya', unit: '', target: 180, direction: 'higher',
        values: [142, 151, 148, 160, 166, 158, 171, 176, 169, 182, 178, 185, 172] },
      { id: 'm-quote-conversion', name: 'Quote conversion rate', category: 'Demand', ownerId: 'priya', unit: '%', target: 38, direction: 'higher',
        values: [31, 33, 32, 34, 35, 33, 36, 37, 35, 38, 37, 39, 34] },
      { id: 'm-cost-per-lead', name: 'Cost per lead', category: 'Demand', ownerId: 'aisha', unit: '£', target: 42, direction: 'lower',
        values: [55, 52, 54, 50, 48, 51, 47, 45, 46, 44, 43, 41, 49] },
      { id: 'm-website-bookings', name: 'Online bookings', category: 'Demand', ownerId: 'aisha', unit: '', target: 90, direction: 'higher',
        values: [58, 62, 66, 64, 71, 74, 72, 79, 83, 81, 87, 92, 94] },
      // Delivery and Quality
      { id: 'm-first-time-fix', name: 'First-time fix rate', category: 'Delivery and Quality', ownerId: 'tom', unit: '%', target: 88, direction: 'higher',
        values: [84, 85, 83, 86, 87, 86, 88, 87, 89, 88, 90, 89, 87] },
      { id: 'm-on-time', name: 'On-time arrival', category: 'Delivery and Quality', ownerId: 'tom', unit: '%', target: 95, direction: 'higher',
        values: [93, 94, 92, 95, 96, 94, 95, 96, 95, 97, 96, 95, 96] },
      { id: 'm-complaints', name: 'Complaints', category: 'Delivery and Quality', ownerId: 'emma', unit: '', target: 6, direction: 'lower',
        values: [11, 10, 12, 9, 8, 10, 8, 7, 9, 6, 7, 5, 9] },
      { id: 'm-review-score', name: 'Average review score', category: 'Delivery and Quality', ownerId: 'emma', unit: '/5', target: 4.7, direction: 'higher',
        values: [4.4, 4.5, 4.4, 4.6, 4.6, 4.5, 4.7, 4.7, 4.6, 4.8, 4.8, 4.7, 4.8] },
      // Growth
      { id: 'm-care-plans', name: 'New care plans sold', category: 'Growth', ownerId: 'priya', unit: '', target: 65, direction: 'higher',
        values: [44, 47, 45, 50, 53, 51, 56, 58, 55, 61, 63, 66, 59] },
      { id: 'm-repeat', name: 'Repeat customer bookings', category: 'Growth', ownerId: 'emma', unit: '%', target: 40, direction: 'higher',
        values: [33, 34, 35, 34, 36, 37, 36, 38, 39, 38, 40, 41, 42] },
      { id: 'm-partner-referrals', name: 'Partner referrals', category: 'Growth', ownerId: 'aisha', unit: '', target: 25, direction: 'higher',
        values: [14, 16, 15, 18, 17, 19, 20, 19, 22, 21, 23, 24, 26] },
      // Finance
      { id: 'm-revenue', name: 'Weekly revenue', category: 'Finance', ownerId: 'liam', unit: '£', target: 96000, direction: 'higher',
        values: [84200, 87900, 86100, 90400, 92800, 89900, 94100, 96800, 93200, 98400, 97100, 100300, 95400] },
      { id: 'm-overdue-invoices', name: 'Overdue invoices over 30 days', category: 'Finance', ownerId: 'liam', unit: '£', target: 15000, direction: 'lower',
        values: [28400, 26900, 27500, 24800, 23100, 24400, 21900, 20400, 21300, 18900, 17600, 16200, 19800] },
      { id: 'm-avg-job-value', name: 'Average job value', category: 'Finance', ownerId: 'liam', unit: '£', target: 228, direction: 'higher',
        values: [209, 214, 211, 218, 221, 219, 224, 227, 225, 230, 232, 231, 229] },
    ],
    objectives: [
      { id: 'o-capacity', title: 'Fill the diary without burning out engineers', quarter: 'This quarter' },
      { id: 'o-demand', title: 'Grow demand we can actually serve', quarter: 'This quarter' },
      { id: 'o-quality', title: 'Fix it right first time, every time', quarter: 'This quarter' },
      { id: 'o-recurring', title: 'Build recurring revenue from care plans', quarter: 'This quarter' },
      { id: 'o-cash', title: 'Get paid faster and protect margin', quarter: 'This quarter' },
    ],
    keyResults: [
      { id: 'kr-util', objectiveId: 'o-capacity', title: 'Engineer utilisation from 79% to 88%', ownerId: 'tom', due: due(38), unit: '%', startValue: 79, targetValue: 88, currentValue: 83,
        confidence: [8, 8, 7, 7, 8, 7, 8, 8, 7, 8, 8, 7, 7] },
      { id: 'kr-hire', objectiveId: 'o-capacity', title: 'Hire and onboard 4 gas engineers', ownerId: 'dan', due: due(45), unit: 'engineers', startValue: 0, targetValue: 4, currentValue: 2,
        confidence: [9, 8, 8, 7, 7, 6, 6, 5, 5, 4, 4, 3, 3] },
      { id: 'kr-slots', objectiveId: 'o-capacity', title: 'Unfilled slots below 8 per week', ownerId: 'james', due: due(31), unit: 'slots', startValue: 21, targetValue: 8, currentValue: 16,
        confidence: [7, 7, 6, 7, 7, 6, 7, 7, 8, 8, 7, 8, 5] },
      { id: 'kr-enquiries', objectiveId: 'o-demand', title: 'Weekly enquiries from 142 to 200', ownerId: 'priya', due: due(52), unit: 'enquiries', startValue: 142, targetValue: 200, currentValue: 172,
        confidence: [8, 8, 8, 7, 8, 7, 8, 8, 7, 8, 8, 8, 7] },
      { id: 'kr-conversion', objectiveId: 'o-demand', title: 'Quote conversion from 31% to 42%', ownerId: 'priya', due: due(52), unit: '%', startValue: 31, targetValue: 42, currentValue: 34,
        confidence: [7, 7, 6, 7, 7, 6, 7, 7, 6, 7, 6, 7, 4] },
      { id: 'kr-online', objectiveId: 'o-demand', title: 'Online bookings to 120 per week', ownerId: 'aisha', due: due(45), unit: 'bookings', startValue: 58, targetValue: 120, currentValue: 94,
        confidence: [6, 7, 7, 7, 8, 8, 8, 8, 9, 8, 9, 9, 9] },
      { id: 'kr-ftf', objectiveId: 'o-quality', title: 'First-time fix rate to 92%', ownerId: 'tom', due: due(59), unit: '%', startValue: 84, targetValue: 92, currentValue: 87,
        confidence: [8, 7, 7, 8, 8, 7, 8, 8, 8, 9, 8, 8, 6] },
      { id: 'kr-complaints', objectiveId: 'o-quality', title: 'Complaints to 3 or fewer per week', ownerId: 'emma', due: due(38), unit: 'complaints', startValue: 11, targetValue: 3, currentValue: 9,
        confidence: [7, 6, 6, 7, 7, 6, 7, 7, 6, 7, 7, 8, 3] },
      { id: 'kr-reviews', objectiveId: 'o-quality', title: 'Review score to 4.9 average', ownerId: 'emma', due: due(66), unit: '/5', startValue: 4.4, targetValue: 4.9, currentValue: 4.8,
        confidence: [8, 8, 8, 8, 9, 8, 9, 9, 8, 9, 9, 9, 8] },
      { id: 'kr-plans', objectiveId: 'o-recurring', title: 'Care plan members from 1,840 to 2,600', ownerId: 'priya', due: due(73), unit: 'members', startValue: 1840, targetValue: 2600, currentValue: 2215,
        confidence: [8, 8, 7, 8, 8, 7, 8, 8, 7, 8, 8, 8, 6] },
      { id: 'kr-churn', objectiveId: 'o-recurring', title: 'Care plan churn below 1.5% monthly', ownerId: 'emma', due: due(59), unit: '%', startValue: 2.6, targetValue: 1.5, currentValue: 1.9,
        confidence: [6, 6, 7, 7, 7, 6, 7, 7, 7, 8, 7, 7, 7] },
      { id: 'kr-overdue', objectiveId: 'o-cash', title: 'Overdue invoices over 30 days below £8,000', ownerId: 'liam', due: due(45), unit: '£', startValue: 28400, targetValue: 8000, currentValue: 19800,
        confidence: [7, 7, 6, 7, 7, 6, 7, 7, 6, 7, 7, 7, 4] },
      { id: 'kr-margin', objectiveId: 'o-cash', title: 'Gross margin from 41% to 46%', ownerId: 'liam', due: due(73), unit: '%', startValue: 41, targetValue: 46, currentValue: 43.5,
        confidence: [7, 7, 7, 8, 7, 7, 8, 8, 7, 8, 8, 8, 8] },
      { id: 'kr-training', objectiveId: 'o-quality', title: 'All engineers complete heat pump training', ownerId: 'dan', due: due(80), unit: 'engineers', startValue: 6, targetValue: 24, currentValue: 15,
        confidence: [8, 8, 8, 7, 8, 8, 7, 8, 8, 8, 8, 8, 8] },
    ],
    issues: [
      { id: 'i-hiring', title: 'Two engineer candidates withdrew after offer, agency pipeline is thin', ownerId: 'dan', priority: 'high', status: 'open', source: 'okr:kr-hire', createdAt: due(-6) },
      { id: 'i-complaints', title: 'Complaints spiked after the new booking text messages went live', ownerId: 'emma', priority: 'high', status: 'open', source: 'okr:kr-complaints', createdAt: due(-3) },
      { id: 'i-parts', title: 'Boiler parts supplier lead time doubled, first-time fix at risk', ownerId: 'tom', priority: 'medium', status: 'open', source: 'manual', createdAt: due(-9) },
      { id: 'i-quotes', title: 'Quotes over £2,000 stall for a week before follow-up', ownerId: 'priya', priority: 'medium', status: 'open', source: 'manual', createdAt: due(-5) },
      { id: 'i-invoices', title: 'Landlord accounts pay on 60 days, overdue balance creeping back up', ownerId: 'liam', priority: 'medium', status: 'open', source: 'manual', createdAt: due(-12) },
      { id: 'i-van', title: 'Van 7 off the road, two engineers sharing one van on Fridays', ownerId: 'james', priority: 'low', status: 'open', source: 'manual', createdAt: due(-2) },
    ],
    todos: [
      { id: 't-agency', title: 'Brief two more recruitment agencies on engineer roles', ownerId: 'dan', due: due(-2), done: false, source: 'issue:i-hiring' },
      { id: 't-texts', title: 'Review booking text message wording with Emma', ownerId: 'james', due: due(-1), done: false, source: 'issue:i-complaints' },
      { id: 't-supplier', title: 'Get second-source quote for boiler parts', ownerId: 'tom', due: due(2), done: false, source: 'issue:i-parts' },
      { id: 't-quote-sla', title: 'Set 48-hour follow-up rule for quotes over £2,000', ownerId: 'priya', due: due(3), done: false, source: 'issue:i-quotes' },
      { id: 't-landlords', title: 'Call top five overdue landlord accounts', ownerId: 'liam', due: due(1), done: false, source: 'issue:i-invoices' },
      { id: 't-van', title: 'Book van 7 into garage and confirm courtesy van', ownerId: 'james', due: due(-4), done: false, source: 'issue:i-van' },
      { id: 't-rota', title: 'Publish January on-call rota', ownerId: 'james', due: due(5), done: false, source: 'manual' },
      { id: 't-reviews', title: 'Ask happy customers for reviews at job close', ownerId: 'emma', due: due(-7), done: true, source: 'manual' },
      { id: 't-campaign', title: 'Approve winter servicing campaign budget', ownerId: 'aisha', due: due(4), done: false, source: 'manual' },
      { id: 't-training', title: 'Confirm heat pump training dates for cohort three', ownerId: 'dan', due: due(6), done: false, source: 'manual' },
    ],
    wins: [
      'Online bookings passed 90 in a week for the first time',
      'Review score held at 4.8 with 61 new reviews',
      'Partner referrals hit target two weeks running',
    ],
    headlines: [
      'Parts supplier lead times doubled across the trade',
      'Two engineer candidates withdrew after accepting offers',
      'Landlord payment terms stretching to 60 days',
    ],
    meetings: [
      { id: 'mtg-1', date: due(-7), rating: 8, notes: 'IDS cleared the rota clash. Hiring flagged amber.' },
      { id: 'mtg-2', date: due(-14), rating: 7, notes: 'Scorecard review ran long. Tighten to five minutes.' },
      { id: 'mtg-3', date: due(-21), rating: 8, notes: 'Care plan push agreed. Owners updated before the meeting.' },
      { id: 'mtg-4', date: due(-28), rating: 6, notes: 'Half the confidence scores landed during the meeting.' },
    ],
  };
}
