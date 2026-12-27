import { join } from 'node:path';

export const ServedBuildDirectoriesConstant = {
    landing: join(__dirname, '..', '..', '..', '..', '..', 'apps', 'landing-app', 'out'),
    webApp: join(__dirname, '..', '..', '..', '..', '..', 'apps', 'game-app', 'dist')
};
