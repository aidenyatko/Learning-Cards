import { Image } from 'react-native'
import config from '../app.json'

export const appName = config.expo.name

export function BrandLogo({ size }: { size: number }) {
  return <Image source={require('../assets/sovadeck-logo.png')}
    accessible={false} resizeMode="contain"
    style={{ width: size, height: size, borderRadius: size * 0.22 }} />
}