import { usePet, PetType } from '../context/PetContext';

export type ThemeType = PetType | 'default';

export const useTheme = (): ThemeType => {
  const { pet } = usePet();
  return pet?.type ?? 'default';
};