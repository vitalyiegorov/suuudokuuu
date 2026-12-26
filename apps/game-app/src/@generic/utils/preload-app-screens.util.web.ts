import * as Duration from 'effect/Duration';
import * as Effect from 'effect/Effect';

export const preloadAppScreens = () => {
    Effect.runFork(
        Effect.sleep(Duration.seconds(2)).pipe(
            Effect.andThen(
                Effect.promise(() =>
                    Promise.all([
                        import('../../app/game'),
                        import('../../app/pause'),
                        import('../../app/winner'),
                        import('../../app/loser'),
                        import('../../app/challenge-won'),
                        import('../../app/challenge-lost'),
                        import('../../app/(tabs)/daily'),
                        import('../../app/(tabs)/history'),
                        import('../../app/(tabs)/settings/index')
                    ])
                )
            ),
            Effect.ignoreCause
        )
    );
};
