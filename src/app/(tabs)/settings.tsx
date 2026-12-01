import { useMemo } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';

function createStyles(colors: any) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 20, gap: 16 },
    title: { fontFamily: 'Fraunces', fontSize: 28, fontWeight: '500', color: colors.ink, marginBottom: 8 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 16,
    },
    rowText: { gap: 2, flex: 1 },
    rowTitle: { fontFamily: 'HankenGrotesk', fontSize: 16, fontWeight: '600', color: colors.ink },
    rowSubtitle: { fontFamily: 'HankenGrotesk', fontSize: 13, color: colors.muted },
  });
}

export default function Settings() {
  const { themeMode, toggleTheme, colors } = useApp();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isDark = themeMode === 'dark';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.rowTitle}>Dark mode</Text>
            <Text style={styles.rowSubtitle}>
              {isDark ? 'Dark theme is on' : 'Light theme is on'}
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.line, true: colors.forest }}
            thumbColor={colors.white}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}