import { View } from 'react-native';

import { UkraineFlagIconStyles as styles } from '../style/ukraine-flag-icon.style.ts';

export const UkraineFlagIcon = () => (
    <View accessibilityElementsHidden importantForAccessibility="no" style={styles.container}>
        <View style={styles.blueStripe} />
        <View style={styles.yellowStripe} />
    </View>
);
