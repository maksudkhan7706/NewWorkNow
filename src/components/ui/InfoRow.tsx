import React from 'react';
import {View, StyleSheet} from 'react-native';
import Typography from './Typography';

interface InfoRowProps {
  label: string;
  value: string | number | undefined | null;
}

const InfoRow: React.FC<InfoRowProps> = ({label, value}) => {
  return (
    <View style={styles.container}>
      <Typography style={styles.label}>{label}:</Typography>
      <Typography style={styles.value}>
        {value !== null && value !== undefined ? String(value) : 'N/A'}
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  value: {
    fontSize: 14,
    color: '#333',
    fontWeight: '400',
    flex: 1,
    textAlign: 'right',
  },
});

export default InfoRow;

