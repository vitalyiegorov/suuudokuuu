import * as Duration from 'effect/Duration';
import * as Effect from 'effect/Effect';

export const preloadAppScreens = () => {
    Effect.runFork(
        Effect.sleep(Duration.seconds(2)).pipe(
            Effect.andThen(
                Effect.promise(() =>
                    Promise.all([
                        import('../../app/game.tsx'),
                        import('../../app/pause.tsx'),
                        import('../../app/winner.tsx'),
                        import('../../app/loser.tsx'),
                        import('../../app/challenge-won.tsx'),
                        import('../../app/challenge-lost.tsx'),
                        import('../../app/(tabs)/daily.tsx'),
                        import('../../app/(tabs)/history.tsx'),
                        import('../../app/(tabs)/settings/index.tsx')
                    ])
                )
            ),
            Effect.ignoreCause
        )
    );
};
