import { Pressable, StyleSheet, Text, View } from 'react-native'
import { choices } from '../src/theme'
import { Transfer } from '../src/Transfer'
import { appName, BrandLogo } from '../src/brand'
import { Page, useAppearance } from '../src/ui'

export default function Settings() {
  const { colors, tr, language, changeLanguage, preference, save, error } = useAppearance()
  return (
    <Page title={tr('Настройки')} fillViewport>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>{tr('Оформление')}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel={tr('Оформление')}
          style={[styles.group, { borderColor: colors.border }]}>
          {choices.map(({ id, label }) => {
            const checked = preference === id
            return (
              <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked }}
                onPress={() => save(id)}
                style={({ pressed }) => [styles.row, { backgroundColor: checked || pressed ? colors.tint : colors.card }]}>
                <View style={[styles.radio, { borderColor: checked ? colors.primary : colors.secondary }]}>
                  {checked && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
                </View>
                <Text style={[styles.label, { color: checked ? colors.primary : colors.text }]}>{tr(label)}</Text>
              </Pressable>
            )
          })}
        </View>
        {error && <Text accessibilityRole="alert" style={[styles.label, { color: colors.text }]}>{error}</Text>}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>{tr('Язык')}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel={tr('Язык')}
          style={[styles.group, { borderColor: colors.border }]}>
          {([['en', 'English'], ['uk', 'Українська'], ['ru', 'Русский']] as const).map(([id, label]) => {
            const checked = language === id
            return <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked }}
              onPress={() => changeLanguage(id)}
              style={({ pressed }) => [styles.row, { backgroundColor: checked || pressed ? colors.tint : colors.card }]}>
              <View style={[styles.radio, { borderColor: checked ? colors.primary : colors.secondary }]}>
                {checked && <View style={[styles.dot, { backgroundColor: colors.primary }]} />}
              </View>
              <Text style={[styles.label, { color: checked ? colors.primary : colors.text }]}>{label}</Text>
            </Pressable>
          })}
        </View>
      </View>
      <Transfer />
      <View style={styles.credit}>
        <BrandLogo size={56} />
        <Text style={{ textAlign: 'center', fontSize: 16, fontWeight: '600', color: colors.text }}>{appName}</Text>
        <Text style={{ textAlign: 'center', fontSize: 14, color: colors.secondary }}>by Aidenyatko</Text>
      </View>
    </Page>
  )
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  credit: { flexGrow: 1, justifyContent: 'flex-end', alignItems: 'center', gap: 6 },
  heading: { fontSize: 18, fontWeight: '600' },
  group: { borderWidth: 1, borderRadius: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, padding: 16, gap: 12 },
  label: { fontSize: 16, flexShrink: 1 },
  radio: { width: 20, height: 20, borderWidth: 2, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5 }
})
