import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardKpis,
  filterTransactions,
  validateNewSaleInput,
  validateNewBarberInput,
  computeStaffBranchClosing,
  getNextShiftCode,
  computeReportSummary,
} from './analytics';
import { INITIAL_BARBERS } from '../mocks/barbers';
import { INITIAL_TRANSACTIONS } from '../mocks/transactions';

test('computeDashboardKpis aggregates all 3 Setia Alam branches accurately', () => {
  const allKpis = computeDashboardKpis('all', INITIAL_BARBERS, INITIAL_TRANSACTIONS);
  const primaKpis = computeDashboardKpis('setia-prima', INITIAL_BARBERS, INITIAL_TRANSACTIONS);
  const taipanKpis = computeDashboardKpis('setia-taipan', INITIAL_BARBERS, INITIAL_TRANSACTIONS);
  const indahKpis = computeDashboardKpis('setia-indah', INITIAL_BARBERS, INITIAL_TRANSACTIONS);

  assert.equal(
    allKpis.salesToday,
    primaKpis.salesToday + taipanKpis.salesToday + indahKpis.salesToday
  );
  assert.equal(allKpis.dailyTarget, 1850 + 1550 + 1400);
  assert.ok(primaKpis.salesToday > 0);
  assert.ok(taipanKpis.salesToday > 0);
  assert.ok(indahKpis.salesToday > 0);
});

test('filterTransactions filters by branch, payment method, and free-text query', () => {
  const setiaPrimaOnly = filterTransactions(INITIAL_TRANSACTIONS, {
    branchId: 'setia-prima',
    barberId: 'ALL',
    paymentMethod: 'ALL',
    searchQuery: '',
  });
  assert.ok(setiaPrimaOnly.length > 0);
  assert.ok(setiaPrimaOnly.every((tx) => tx.branchId === 'setia-prima'));

  const qrPaySearch = filterTransactions(INITIAL_TRANSACTIONS, {
    branchId: 'all',
    barberId: 'ALL',
    paymentMethod: 'QR Pay',
    searchQuery: 'Sojib',
  });
  assert.equal(qrPaySearch.length, 2);
  assert.equal(qrPaySearch[0].barberName, 'Sojib');
});

test('validateNewSaleInput enforces client name and positive price', () => {
  const missingClient = validateNewSaleInput({
    branchId: 'setia-prima',
    barberId: 'brb-sojib',
    serviceId: 'srv-skin-fade',
    clientName: ' ',
    price: 45,
    tip: 5,
    paymentMethod: 'QR Pay',
  });
  assert.ok(missingClient !== null);

  const validInput = validateNewSaleInput({
    branchId: 'setia-taipan',
    barberId: 'brb-choton',
    serviceId: 'srv-full-pkg',
    clientName: 'Encik Razak',
    price: 75,
    tip: 10,
    paymentMethod: 'Card',
  });
  assert.equal(validInput, null);
});

test('computeStaffBranchClosing auto-calculates Sojib & Amjad columns and 10pm Shut Down totals', () => {
  const closing = computeStaffBranchClosing(
    'setia-prima',
    INITIAL_BARBERS,
    INITIAL_TRANSACTIONS
  );
  assert.equal(closing.barberSummaries.length, 2);
  assert.equal(closing.barberSummaries[0].barberName, 'Sojib');
  assert.equal(closing.barberSummaries[1].barberName, 'Amjad');
  assert.equal(
    closing.grandTotal,
    closing.totalCash + closing.totalQr + closing.totalTips
  );
});

test('validateNewBarberInput validates barber name and chair number', () => {
  assert.ok(
    validateNewBarberInput({
      name: '',
      branchId: 'setia-prima',
      role: 'Barber',
      chairNumber: 3,
    }) !== null
  );
  assert.equal(
    validateNewBarberInput({
      name: 'Faizul Kamal',
      branchId: 'setia-prima',
      role: 'Barber',
      chairNumber: 3,
    }),
    null
  );
});

test('getNextShiftCode cycles through shift codes deterministically', () => {
  assert.equal(getNextShiftCode('10-7'), '10-10');
  assert.equal(getNextShiftCode('10-10'), '1-10');
  assert.equal(getNextShiftCode('1-10'), 'OFF');
  assert.equal(getNextShiftCode('OFF'), '10-7');
});

test('computeReportSummary recomputes Today, Month, and YTD totals', () => {
  const todayReport = computeReportSummary('today', 'all', INITIAL_BARBERS);
  const monthReport = computeReportSummary('month', 'all', INITIAL_BARBERS);
  const ytdReport = computeReportSummary('ytd', 'all', INITIAL_BARBERS);

  assert.ok(ytdReport.revenue > monthReport.revenue);
  assert.ok(monthReport.revenue > todayReport.revenue);
  assert.equal(ytdReport.byBranch.length, 3);
});
