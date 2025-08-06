import React from 'react';
import {View, Text, StyleSheet, ViewStyle, TextStyle} from 'react-native';
import Typography from './Typography';

type Props = {
  title: string;
  value: string | number;
  cardStyle?: ViewStyle;
  titleStyle?: TextStyle;
  valueStyle?: TextStyle;
};

const CommonCard = ({
  title,
  value,
  cardStyle,
  titleStyle,
  valueStyle,
}: Props) => {
  return (
    <View style={[styles.card, cardStyle]}>
      <Typography style={[styles.title, titleStyle]}>{title}</Typography>
      <Typography style={[styles.value, valueStyle]}>{value}</Typography>
    </View>
  );
};

export default CommonCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderWidth:1,
    borderColor:'#EFF0F6',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 8,
    elevation: 3,
    width:'48%',
    height:100
  },
  title: {
    fontSize: 14,
    color: '#000',
    marginBottom: 4,
    fontWeight: '500',
  },
  value: {
    fontSize: 24,
    color: '#15443F',
    fontWeight: '700',
    marginTop:10
  },
});
