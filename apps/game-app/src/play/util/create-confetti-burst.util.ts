import { winConfettiPaletteConstant } from '../constant/win-confetti-palette.constant.ts';

import type { ConfettiParticleInterface } from '../interface/confetti-particle.interface.ts';

const halfTurnDegrees = 180;
const radiansPerDegree = Math.PI / halfTurnDegrees;
const fullTurnRadians = Math.PI * 2;
const minLaunchAngleDegrees = 45;
const maxLaunchAngleDegrees = 75;
const minSpeedRatio = 2.6;
const maxSpeedRatio = 3.5;
const minGravityRatio = 1.05;
const maxGravityRatio = 1.25;
const minVerticalDrag = 2.2;
const maxVerticalDrag = 2.9;
const minHorizontalDragRatio = 0.6;
const maxHorizontalDragRatio = 0.95;
const minWidth = 7;
const maxWidth = 13;
const minAspectRatio = 0.5;
const maxAspectRatio = 1.1;
const minLifetimeSeconds = 3.1;
const maxLifetimeSeconds = 3.9;
const emissionStaggerSeconds = 0.25;
const minSpinRate = 2;
const maxSpinRate = 9;
const minFlipRate = 4;
const maxFlipRate = 12;
const minSwayAmplitude = 4;
const maxSwayAmplitude = 16;
const minSwayFrequency = 1.5;
const maxSwayFrequency = 3.5;
const spawnJitterRatio = 0.03;
const leftCannonDirection = 1;
const rightCannonDirection = -1;
const counterClockwiseProbability = 0.5;
const randomInRange = (minimum: number, maximum: number): number => minimum + Math.random() * (maximum - minimum);

const createConfettiParticle = (screenWidth: number, screenHeight: number, index: number): ConfettiParticleInterface => {
    const cannonDirection = index % 2 === 0 ? leftCannonDirection : rightCannonDirection;
    const cannonX = cannonDirection === leftCannonDirection ? 0 : screenWidth;
    const spawnJitter = screenWidth * spawnJitterRatio;
    const launchAngle = randomInRange(minLaunchAngleDegrees, maxLaunchAngleDegrees) * radiansPerDegree;
    const speed = screenHeight * randomInRange(minSpeedRatio, maxSpeedRatio);
    const verticalDrag = randomInRange(minVerticalDrag, maxVerticalDrag);
    const horizontalDragRatio = randomInRange(minHorizontalDragRatio, maxHorizontalDragRatio);
    const width = randomInRange(minWidth, maxWidth);

    return {
        colorIndex: Math.floor(Math.random() * winConfettiPaletteConstant.length),
        emissionDelaySeconds: Math.random() * emissionStaggerSeconds,
        flipPhase: Math.random() * fullTurnRadians,
        flipRate: randomInRange(minFlipRate, maxFlipRate),
        gravity: screenHeight * randomInRange(minGravityRatio, maxGravityRatio),
        height: width * randomInRange(minAspectRatio, maxAspectRatio),
        horizontalDrag: (verticalDrag * screenHeight * horizontalDragRatio) / screenWidth,
        initialVelocityX: cannonDirection * speed * Math.cos(launchAngle),
        initialVelocityY: -speed * Math.sin(launchAngle),
        lifetimeSeconds: randomInRange(minLifetimeSeconds, maxLifetimeSeconds),
        spawnX: cannonX + cannonDirection * Math.random() * spawnJitter,
        spawnY: screenHeight - Math.random() * spawnJitter,
        spinPhase: Math.random() * fullTurnRadians,
        spinRate: (Math.random() < counterClockwiseProbability ? -1 : 1) * randomInRange(minSpinRate, maxSpinRate),
        swayAmplitude: randomInRange(minSwayAmplitude, maxSwayAmplitude),
        swayFrequency: randomInRange(minSwayFrequency, maxSwayFrequency),
        swayPhase: Math.random() * fullTurnRadians,
        verticalDrag,
        width
    };
};

export const createConfettiBurst = (screenWidth: number, screenHeight: number, particleAmount: number): ConfettiParticleInterface[] =>
    Array.from({ length: particleAmount }, (_unused, index) => createConfettiParticle(screenWidth, screenHeight, index));
