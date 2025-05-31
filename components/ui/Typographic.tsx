// components/Typographic.tsx
import React from 'react';
import {Text as RNText, TextProps, TextStyle} from 'react-native';

interface TypographicProps extends TextProps {
  style?: TextStyle;
  color?: string;
  fontSize?: number;
  fontWeight?: any;
}

const Typographic: React.FC<TypographicProps> = ({
  style,
  children,
  color = '#15443F',
  fontSize = 18,
  fontWeight = 'bold',
  ...rest
}) => {
  return (
    <RNText
      allowFontScaling={false}
      style={[
        {color: '#15443F', fontSize: fontSize, fontWeight: fontWeight},
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
};

export default Typographic;
