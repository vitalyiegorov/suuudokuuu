export const hideAppSplashScreen = (): Promise<void> => {
    document.querySelector('#app-splash')?.remove();

    return Promise.resolve();
};
