import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useApp } from '../../context/AppContext';
import { isFestiveSeason } from '../../theme';

type Greeting = {
  text: string;
  emoji: string;
};

function getGreeting(): Greeting {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return { text: 'Good morning', emoji: '☀️' };
  if (hour >= 12 && hour < 17) return { text: 'Good afternoon', emoji: '🌤️' };
  if (hour >= 17 && hour < 21) return { text: 'Good evening', emoji: '🌙' };
  return { text: 'Good night', emoji: '🌙' };
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function createStyles(colors: any) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.bg },
    content: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 32 },
    header: { marginBottom: 32, gap: 12 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
    headerText: { flex: 1, gap: 4 },
    greeting: {
      fontFamily: 'Fraunces',
      fontSize: 32,
      fontWeight: '500',
      color: colors.ink,
      lineHeight: 32 * 1.18,
    },
    subtitle: { fontFamily: 'HankenGrotesk', fontSize: 16, color: colors.muted, lineHeight: 16 * 1.55 },
    date: { fontFamily: 'HankenGrotesk', fontSize: 12, color: colors.mutedSoft, marginTop: 4 },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.forest,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: { fontFamily: 'Fraunces', fontSize: 20, fontWeight: '500', color: colors.white },
    section: { gap: 16 },
    sectionTitle: {
      fontFamily: 'HankenGrotesk',
      fontSize: 12,
      fontWeight: '600',
      color: colors.mutedSoft,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
    shortcutList: { gap: 12 },
    shortcutCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 16,
      shadowColor: colors.ink,
      shadowOpacity: 0.05,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
    },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: 8,
      backgroundColor: colors.surfaceMist,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shortcutText: { flex: 1, gap: 2 },
    cardLabel: { fontFamily: 'HankenGrotesk', fontSize: 17, fontWeight: '600', color: colors.ink },
    cardDescription: { fontFamily: 'HankenGrotesk', fontSize: 14, color: colors.muted, lineHeight: 14 * 1.55 },
  });
}

function ShortcutCard({
  shortcut,
  colors,
  styles,
  onPress,
}: {
  shortcut: { id: string; label: string; description?: string; icon: string; route: string };
  colors: any;
  styles: ReturnType<typeof createStyles>;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      style={[styles.shortcutCard, animatedStyle]}
      onPressIn={() => {
        // eslint-disable-next-line react-hooks/immutability
        scale.value = withSpring(0.985);
      }}
      onPressOut={() => {
        // eslint-disable-next-line react-hooks/immutability
        scale.value = withSpring(1);
      }}
      onPress={onPress}
    >
      <View style={styles.iconWrap}>
        <Ionicons name={shortcut.icon as any} size={24} color={colors.forest} />
      </View>
      <View style={styles.shortcutText}>
        <Text style={styles.cardLabel}>{shortcut.label}</Text>
        {shortcut.description ? (
          <Text style={styles.cardDescription}>{shortcut.description}</Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.mutedSoft} />
    </AnimatedPressable>
  );
}

export default function Home() {
  const router = useRouter();
  const { userName, shortcuts, colors } = useApp();
  const greeting = useMemo(() => getGreeting(), []);
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerText}>
              <Text style={styles.greeting}>
                {greeting.text}, {userName}
              </Text>
              <Text style={styles.subtitle}>
                {isFestiveSeason() ? '🎄 Season\'s greetings — what would you like to do today?' : 'What would you like to do today?'}
              </Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
            </View>
          </View>
          <Text style={styles.date}>
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shortcuts</Text>
          <View style={styles.shortcutList}>
            {shortcuts.map((shortcut) => (
              <ShortcutCard
                key={shortcut.id}
                shortcut={shortcut}
                colors={colors}
                styles={styles}
                onPress={() => router.push(shortcut.route as any)}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}