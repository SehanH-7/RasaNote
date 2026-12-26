import { Feather, type FeatherIconName } from '@react-native-vector-icons/feather';
import type { ColorValue } from 'react-native';

export type IconName = FeatherIconName;

type IconProps = {
  name: IconName;
  color: ColorValue;
  size?: number;
};

/** The only file that imports the icon library, so it is easy to replace. */
export function Icon({ name, color, size = 24 }: IconProps) {
  return <Feather name={name} color={color} size={size} />;
}
