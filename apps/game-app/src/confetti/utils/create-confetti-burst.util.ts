import {
    confettiEmissionStaggerSecondsConstant,
    confettiFullTurnRadiansConstant,
    confettiMaxAspectRatioConstant,
    confettiMaxFlipRateConstant,
    confettiMaxGravityRatioConstant,
    confettiMaxHorizontalDragRatioConstant,
    confettiMaxLaunchAngleDegreesConstant,
    confettiMaxLifetimeSecondsConstant,
    confettiMaxSpeedRatioConstant,
    confettiMaxSpinRateConstant,
    confettiMaxSwayAmplitudeConstant,
    confettiMaxSwayFrequencyConstant,
    confettiMaxVerticalDragConstant,
    confettiMaxWidthConstant,
    confettiMinAspectRatioConstant,
    confettiMinFlipRateConstant,
    confettiMinGravityRatioConstant,
    confettiMinHorizontalDragRatioConstant,
    confettiMinLaunchAngleDegreesConstant,
    confettiMinLifetimeSecondsConstant,
    confettiMinSpeedRatioConstant,
    confettiMinSpinRateConstant,
    confettiMinSwayAmplitudeConstant,
    confettiMinSwayFrequencyConstant,
    confettiMinVerticalDragConstant,
    confettiMinWidthConstant,
    confettiRadiansPerDegreeConstant,
    confettiSpawnJitterRatioConstant
} from '../constants/confetti-physics.constant.ts';
import { winConfettiPaletteConstant } from '../constants/win-confetti.constant.ts';

import type { ConfettiParticleInterface } from '../interfaces/confetti-particle.interface.ts';

const leftCannonDirection = 1;
const rightCannonDirection = -1;
const counterClockwiseProbability = 0.5;

const randomInRange = (minimum: number, maximum: number): number => minimum + Math.random() * (maximum - minimum);

const createConfettiParticle = (screenWidth: number, screenHeight: number, index: number): ConfettiParticleInterface => {
    const cannonDirection = index % 2 === 0 ? leftCannonDirection : rightCannonDirection;
    const cannonX = cannonDirection === leftCannonDirection ? 0 : screenWidth;
    const spawnJitter = screenWidth * confettiSpawnJitterRatioConstant;
    const launchAngle =
        randomInRange(confettiMinLaunchAngleDegreesConstant, confettiMaxLaunchAngleDegreesConstant) * confettiRadiansPerDegreeConstant;
    const speed = screenHeight * randomInRange(confettiMinSpeedRatioConstant, confettiMaxSpeedRatioConstant);
    const verticalDrag = randomInRange(confettiMinVerticalDragConstant, confettiMaxVerticalDragConstant);
    const horizontalDragRatio = randomInRange(confettiMinHorizontalDragRatioConstant, confettiMaxHorizontalDragRatioConstant);
    const width = randomInRange(confettiMinWidthConstant, confettiMaxWidthConstant);

    return {
        colorIndex: Math.floor(Math.random() * winConfettiPaletteConstant.length),
        emissionDelaySeconds: Math.random() * confettiEmissionStaggerSecondsConstant,
        flipPhase: Math.random() * confettiFullTurnRadiansConstant,
        flipRate: randomInRange(confettiMinFlipRateConstant, confettiMaxFlipRateConstant),
        gravity: screenHeight * randomInRange(confettiMinGravityRatioConstant, confettiMaxGravityRatioConstant),
        height: width * randomInRange(confettiMinAspectRatioConstant, confettiMaxAspectRatioConstant),
        horizontalDrag: (verticalDrag * screenHeight * horizontalDragRatio) / screenWidth,
        initialVelocityX: cannonDirection * speed * Math.cos(launchAngle),
        initialVelocityY: -speed * Math.sin(launchAngle),
        lifetimeSeconds: randomInRange(confettiMinLifetimeSecondsConstant, confettiMaxLifetimeSecondsConstant),
        spawnX: cannonX + cannonDirection * Math.random() * spawnJitter,
        spawnY: screenHeight - Math.random() * spawnJitter,
        spinPhase: Math.random() * confettiFullTurnRadiansConstant,
        spinRate:
            (Math.random() < counterClockwiseProbability ? -1 : 1) *
            randomInRange(confettiMinSpinRateConstant, confettiMaxSpinRateConstant),
        swayAmplitude: randomInRange(confettiMinSwayAmplitudeConstant, confettiMaxSwayAmplitudeConstant),
        swayFrequency: randomInRange(confettiMinSwayFrequencyConstant, confettiMaxSwayFrequencyConstant),
        swayPhase: Math.random() * confettiFullTurnRadiansConstant,
        verticalDrag,
        width
    };
};

export const createConfettiBurst = (screenWidth: number, screenHeight: number, particleAmount: number): ConfettiParticleInterface[] =>
    Array.from({ length: particleAmount }, (_unused, index) => createConfettiParticle(screenWidth, screenHeight, index));
