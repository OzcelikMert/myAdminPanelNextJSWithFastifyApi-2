export enum DateMask {
  ALL = "yyyy-mm-dd HH:MM:ss",
  UNIFIED_ALL = "yyyymmddHHMMss",
  DATE = "yyyy-mm-dd",
}

const I18N = {
  dayNames: [
    "Sun",
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ],
  monthNames: [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
} as const;

const MASK_TOKEN_REGEX =
  /d{1,4}|m{1,4}|yy(?:yy)?|([HhMsTt])\1?|[LloSZ]|"[^"]*"|'[^']*'/g;
const TIMEZONE_REGEX =
  /\b(?:[PMCEA][SDP]T|(?:Pacific|Mountain|Central|Eastern|Atlantic) (?:Standard|Daylight|Prevailing) Time|(?:GMT|UTC)(?:[-+]\d{4})?)\b/g;
const TIMEZONE_CLIP_REGEX = /[^-+\dA-Z]/g;

const padNumber = (value: string | number, length = 2): string => {
  let str = String(value);
  while (str.length < length) {
    str = `0${str}`;
  }
  return str;
};

const addDays = (date: Date, days: number): void => {
  date.setDate(date.getDate() + days);
};

const tomorrow = (date: Date): void => {
  addDays(date, 1);
};

const yesterday = (date: Date): void => {
  addDays(date, -1);
};

const addMonths = (date: Date, months: number): void => {
  date.setMonth(date.getMonth() + months);
};

const addYears = (date: Date, years: number): void => {
  date.setFullYear(date.getFullYear() + years);
};

const getStringWithMask = (
  date: Date | string | number,
  mask: string | DateMask = DateMask.ALL,
  utc = false
): string => {
  const targetDate = date instanceof Date ? new Date(date.getTime()) : new Date(date);
  if (Number.isNaN(targetDate.getTime())) {
    throw new SyntaxError("invalid date");
  }

  let activeMask = String(mask);
  let useUtc = utc;

  if (activeMask.startsWith("UTC:")) {
    activeMask = activeMask.slice(4);
    useUtc = true;
  }

  const getterPrefix = useUtc ? "getUTC" : "get";
  const d = targetDate[`${getterPrefix}Date`]();
  const D = targetDate[`${getterPrefix}Day`]();
  const m = targetDate[`${getterPrefix}Month`]();
  const y = targetDate[`${getterPrefix}FullYear`]();
  const H = targetDate[`${getterPrefix}Hours`]();
  const M = targetDate[`${getterPrefix}Minutes`]();
  const s = targetDate[`${getterPrefix}Seconds`]();
  const L = targetDate[`${getterPrefix}Milliseconds`]();
  const o = useUtc ? 0 : targetDate.getTimezoneOffset();

  const ordinalIndex = d % 10 > 3 ? 0 : (((d % 100) - (d % 10) !== 10 ? 1 : 0) * d) % 10;
  const ordinals = ["th", "st", "nd", "rd"] as const;

  const timezoneMatch = String(targetDate).match(TIMEZONE_REGEX);
  const timezoneAbbr = useUtc
    ? "UTC"
    : (timezoneMatch?.[timezoneMatch.length - 1] ?? "").replace(
        TIMEZONE_CLIP_REGEX,
        ""
      );

  const flags: Record<string, string | number> = {
    d,
    dd: padNumber(d),
    ddd: I18N.dayNames[D],
    dddd: I18N.dayNames[D + 7],
    m: m + 1,
    mm: padNumber(m + 1),
    mmm: I18N.monthNames[m],
    mmmm: I18N.monthNames[m + 12],
    yy: String(y).slice(2),
    yyyy: y,
    h: H % 12 || 12,
    hh: padNumber(H % 12 || 12),
    H,
    HH: padNumber(H),
    M,
    MM: padNumber(M),
    s,
    ss: padNumber(s),
    l: padNumber(L, 3),
    L: padNumber(L > 99 ? Math.round(L / 10) : L),
    t: H < 12 ? "a" : "p",
    tt: H < 12 ? "am" : "pm",
    T: H < 12 ? "A" : "P",
    TT: H < 12 ? "AM" : "PM",
    Z: timezoneAbbr,
    o:
      (o > 0 ? "-" : "+") +
      padNumber(Math.floor(Math.abs(o) / 60) * 100 + (Math.abs(o) % 60), 4),
    S: ordinals[ordinalIndex],
  };

  return activeMask.replace(MASK_TOKEN_REGEX, (match) =>
    match in flags ? String(flags[match]) : match.slice(1, match.length - 1)
  );
};

const diffDays = (baseDate: Date, targetDate: Date): number => {
  const diffInDays =
    (targetDate.getTime() - baseDate.getTime()) / (1000 * 60 * 60 * 24);
  return Math.ceil(diffInDays);
};

const diffMinutes = (baseDate: Date, targetDate: Date): number => {
  const diffInMinutes = (baseDate.getTime() - targetDate.getTime()) / (1000 * 60);
  return Math.round(diffInMinutes);
};

const diffSeconds = (baseDate: Date, targetDate: Date): number => {
  const diffInSeconds = (baseDate.getTime() - targetDate.getTime()) / 1000;
  return Math.round(diffInSeconds);
};

const convertHoursToMS = (hours: number): number => 1000 * 60 * 60 * hours;

const convertDaysToSeconds = (days: number): number => days * 86400;

export const DateLibrary = {
  addDays,
  tomorrow,
  yesterday,
  addMonths,
  addYears,
  getStringWithMask,
  diffDays,
  diffMinutes,
  diffSeconds,
  convertHoursToMS,
  convertDaysToSeconds,
};
