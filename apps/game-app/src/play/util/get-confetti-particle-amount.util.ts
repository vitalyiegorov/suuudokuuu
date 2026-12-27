const referenceScreenWidth = 390;
const referenceScreenHeight = 844;
const referenceScreenArea = referenceScreenWidth * referenceScreenHeight;
const baseParticleAmount = 200;
const minParticleAmount = 80;
const maxParticleAmount = 250;

export const getConfettiParticleAmount = (screenWidth: number, screenHeight: number): number => {
    const areaScale = Math.sqrt((screenWidth * screenHeight) / referenceScreenArea);
    const scaledAmount = Math.round(baseParticleAmount * areaScale);

    return Math.min(maxParticleAmount, Math.max(minParticleAmount, scaledAmount));
};
