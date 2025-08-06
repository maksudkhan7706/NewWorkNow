import React from 'react';
import {Text as RNText, TextProps, StyleProp, TextStyle} from 'react-native';

interface TypographyProps extends TextProps {
  style?: StyleProp<TextStyle>;
  color?: string;
  fontSize?: number;
  fontWeight?: any;
}

const Typography: React.FC<TypographyProps> = ({
  style,
  children,
  color = '#15443F',
  fontSize = 14,
  fontWeight = '500',
  ...rest
}) => {
  return (
    <RNText
      allowFontScaling={false}
      style={[{color, fontSize, fontWeight}, style]}
      {...rest}>
      {children}
    </RNText>
  );
};

export default Typography;
