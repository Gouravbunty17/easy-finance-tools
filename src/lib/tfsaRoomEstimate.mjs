// Annual contribution room estimate under continuous eligibility.
// Contributions before the selected year and current-year deposits must be disjoint.
// Only withdrawals restored before/as of January 1 of the selected year count.
// This is not an assessment of historical monthly excess tax or interrupted residency.
export function calculateTfsaRoomFromTotals({accruedRoom,priorContributions,restoredWithdrawals,currentContributions}) {
  const nonnegative = n => Math.max(0, Number(n) || 0);
  const usedRoom = nonnegative(priorContributions) + nonnegative(currentContributions) - nonnegative(restoredWithdrawals);
  const available = nonnegative(accruedRoom) - usedRoom;
  return {usedRoom,estimatedRoom:Math.max(0,available),excess:Math.max(0,-available)};
}
