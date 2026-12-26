import { isUndefined } from 'effect/Predicate';

export const getDayStreak = (dayNumbers: readonly number[], todayDayNumber: number): number => {
    const uniqueDayNumbers = Array.from(new Set(dayNumbers)).filter(dayNumber => dayNumber <= todayDayNumber);

    uniqueDayNumbers.sort((firstDayNumber, secondDayNumber) => secondDayNumber - firstDayNumber);

    const [latestDayNumber] = uniqueDayNumbers;

    if (isUndefined(latestDayNumber) || latestDayNumber < todayDayNumber - 1) {
        return 0;
    }

    let expectedDayNumber = latestDayNumber;
    let streak = 0;

    for (const dayNumber of uniqueDayNumbers) {
        if (dayNumber !== expectedDayNumber) {
            break;
        }

        streak += 1;
        expectedDayNumber -= 1;
    }

    return streak;
};
