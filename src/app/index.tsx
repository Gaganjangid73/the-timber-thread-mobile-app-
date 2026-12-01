import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { useRouter } from 'expo-router';
import { colors, isFestiveSeason } from '../theme';

export default function SplashScreen() {
  const router = useRouter();
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.04, { duration: 900 }), withTiming(1, { duration: 900 })),
      -1,
      true,
    );

    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 350 }, (finished) => {
        if (finished) {
          runOnJS(router.replace)('/home');
        }
      });
    }, 2650);

    return () => clearTimeout(timer);
  }, [opacity, router, scale]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const logoStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      <Animated.Image
        source={isFestiveSeason() ? require('../assest/logo-festive.png') : require('../assest/logo.png')}
        style={[styles.logo, logoStyle]}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 220,
    height: 220,
  },
});