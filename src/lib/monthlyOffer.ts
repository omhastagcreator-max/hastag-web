/** Offers run month by month and end on the last day of the month (India time). */
export function monthlyOffer(now: Date = new Date()) {
  const ist = new Date(now.getTime() + 330 * 60_000); // read with getUTC* = India time
  const y = ist.getUTCFullYear();
  const m = ist.getUTCMonth();
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const daysLeft = lastDay - ist.getUTCDate();
  const month = new Date(Date.UTC(y, m, 1)).toLocaleString("en-IN", { month: "long", timeZone: "UTC" });
  return { month, daysLeft, label: daysLeft === 0 ? "today" : `in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}` };
}

/** Whole-number discount, rounded down so it is never overstated. */
export const percentOff = (price: number, was: number) => Math.floor(((was - price) / was) * 100);
