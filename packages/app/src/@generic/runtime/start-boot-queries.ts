import { currentRunAtom } from '../../game/query/use-current-run.query';
import { settingsAtom } from '../../settings/query/use-settings.query';
import { appAtomRegistry } from '../constants/app-atom-registry.constant';

appAtomRegistry.mount(settingsAtom);
appAtomRegistry.mount(currentRunAtom);
