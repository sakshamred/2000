import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getFlag(key: string): Promise<boolean> {
  const val = await AsyncStorage.getItem(key);
  return val === 'true';
}

export async function setFlag(key: string, value: boolean): Promise<void> {
  await AsyncStorage.setItem(key, value ? 'true' : 'false');
}

export async function getString(key: string): Promise<string | null> {
  return AsyncStorage.getItem(key);
}

export async function setString(key: string, value: string): Promise<void> {
  await AsyncStorage.setItem(key, value);
}
