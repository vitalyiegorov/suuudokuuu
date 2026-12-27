const SecondsPerMinute = 60;
const MinutesPerHour = 60;
const HoursPerDay = 24;
const SecondsPerHour = SecondsPerMinute * MinutesPerHour;

export const TimeConstant = {
    millisecondsPerSecond: 1000,
    secondsPerMinute: SecondsPerMinute,
    secondsPerHour: SecondsPerHour,
    secondsPerDay: SecondsPerHour * HoursPerDay
};
