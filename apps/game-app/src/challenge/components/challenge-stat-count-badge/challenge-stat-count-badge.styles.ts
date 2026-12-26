import { StyleSheet } from 'react-native';

export const ChallengeStatCountBadgeStyles = StyleSheet.create({
    badge: {
        alignItems: 'center',
        borderRadius: 999,
        justifyContent: 'center',
        minHeight: 19,
        minWidth: 19,
        paddingHorizontal: 5
    },
    count: {
        fontFamily: 'Inter_700Bold',
        fontSize: 12,
        lineHeight: 15
    },
    ring: {
        borderRadius: 999,
        end: -8,
        padding: 2.5,
        position: 'absolute',
        top: -8
    }
});
