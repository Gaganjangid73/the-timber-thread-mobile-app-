import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';

function createStyles(colors: any) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 20, gap: 24 },
    avatar: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: colors.forest,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      marginTop: 16,
    },
    avatarText: { fontFamily: 'Fraunces', fontSize: 36, fontWeight: '500', color: colors.white },
    name: { fontFamily: 'Fraunces', fontSize: 28, fontWeight: '500', color: colors.ink, textAlign: 'center' },
    subtitle: { fontFamily: 'HankenGrotesk', fontSize: 14, color: colors.muted, textAlign: 'center' },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 16,
      gap: 8,
    },
    label: { fontFamily: 'HankenGrotesk', fontSize: 12, fontWeight: '600', color: colors.mutedSoft, textTransform: 'uppercase', letterSpacing: 0.8 },
    value: { fontFamily: 'HankenGrotesk', fontSize: 16, color: colors.ink },
  });
}

export default function Profile() {
  const { userName, colors, themeMode } = useApp();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{userName}</Text>
        <Text style={styles.subtitle}>Timber Thread member</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Theme</Text>
          <Text style={styles.value}>{themeMode === 'dark' ? 'Dark' : 'Light'}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}