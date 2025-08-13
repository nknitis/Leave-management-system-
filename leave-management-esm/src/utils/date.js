export const toDate = (d) => new Date(d);

export const isValidRange = (start, end) => {
  const s = toDate(start);
  const e = toDate(end);
  return !isNaN(s) && !isNaN(e) && s <= e;
};


export const inclusiveDayDiff = (start, end) => {
  const msInDay = 24 * 60 * 60 * 1000;
  const s = new Date(new Date(start).setHours(0,0,0,0));
  const e = new Date(new Date(end).setHours(0,0,0,0));
  return Math.floor((e - s) / msInDay) + 1;
};

export const rangesOverlap = (aStart, aEnd, bStart, bEnd) => {
  const aS = toDate(aStart);
  const aE = toDate(aEnd);
  const bS = toDate(bStart);
  const bE = toDate(bEnd);
  return aS <= bE && bS <= aE;
};
