import LucideShare from 'lucide-react-native/icons/share';
import LucideShare2 from 'lucide-react-native/icons/share-2';
import { Platform } from 'react-native';

export const ShareIconConstant = Platform.OS === 'ios' ? LucideShare : LucideShare2;
