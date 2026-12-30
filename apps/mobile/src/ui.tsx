import { createContext, useContext, type ReactNode } from 'react'
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Icon, type IconName } from './icons'
import { BrandLogo } from './brand'
import type { palette, Preference } from './theme'
import type { Language, Message } from './locale'

export const AppearanceContext = createContext<{
  language: Language
  changeLanguage: (value: Language) => void
  tr: (key: Message) => string
  colors: typeof palette.light
  preference: Preference
  save: (value: Preference) => void
  error: string | null
} | null>(null)

export function useAppearance() {
  const value = useContext(AppearanceContext)
  if (!value) throw new Error('Missing appearance provider')
  return value
}

export function Page({ title, children, bottomInset = false, fillViewport = false, branded = false }: {
  title: string
  children: ReactNode
  bottomInset?: boolean
  fillViewport?: boolean
  branded?: boolean
}) {
  const { colors } = useAppearance()
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.background }}>
      <SafeAreaView edges={bottomInset ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, fillViewport && styles.fillViewport]}>
          <View style={styles.titleRow}>
            {branded && <BrandLogo size={34} />}
            <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>{title}</Text>
          </View>
          {children}
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  )
}

export function Action({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useAppearance()
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.action, { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 }]}>
      <Text style={[styles.label, { color: colors.onPrimary }]}>{label}</Text>
    </Pressable>
  )
}

export function EmptyState({ icon, title, description, children }: {
  icon: IconName; title: string; description: string; children?: ReactNode
}) {
  const { colors } = useAppearance()
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.badge, { backgroundColor: colors.tint }]}>
        <Icon name={icon} color={colors.primary} size={32} />
      </View>
      <Text style={[styles.heading, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.copy, { color: colors.secondary }]}>{description}</Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  page: { padding: 16, gap: 20, maxWidth: 600, width: '100%', alignSelf: 'center' },
  fillViewport: { flexGrow: 1 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 24, fontWeight: '700', flexShrink: 1 },
  card: { padding: 16, paddingTop: 24, borderRadius: 12, gap: 12, borderWidth: 1 },
  badge: { alignSelf: 'center', padding: 16, borderRadius: 32, marginBottom: 4 },
  heading: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  copy: { fontSize: 16, lineHeight: 24, textAlign: 'center', marginBottom: 8 },
  action: { minHeight: 48, justifyContent: 'center', padding: 12, borderRadius: 12 },
  label: { fontSize: 16, fontWeight: '600', textAlign: 'center' }
})
