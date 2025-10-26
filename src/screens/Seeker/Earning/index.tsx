import { Dimensions, StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import { TouchableOpacity } from 'react-native';
import LineChart from 'react-native-simple-line-chart';

const SeekerEarning = () => {
  const [activeTab, setActiveTab] = useState('All-Time');

  const chartData = [
    {
      value: 35,
      label: 'Jan',
    },
    {
      value: 30,
      label: 'Feb',
    },
    {
      value: 35,
      label: 'Mar',
    },
    {
      value: 40,
      label: 'Apr',
    },
    {
      value: 30,
      label: 'May',
    },
    {
      value: 42,
      label: 'Jun',
    },
    {
      value: 38,
      label: 'Jul',
    },
  ];

  return (
    <SeekerHeaderWrapper
      headerTitle="Earning"
      leftIconSource={require('@/assets/images/Union.png')}
    >
      <View style={{ flex: 1, paddingHorizontal: 15 }}>
        {/* Top earnings */}
        <View style={styles.commonRowSpace}>
          <Typography style={styles.heading}>Total 40 found</Typography>
          <Typography style={styles.heading}>₹ 10,200 .00</Typography>
        </View>
        <View style={styles.commonRowSpace}>
          <Typography style={styles.heading}>This Month</Typography>
          <Typography style={styles.heading}>₹ 8,200</Typography>
        </View>

        {/* Tabs */}
        <View style={styles.tabsRow}>
          {['All-Time', 'Monthly', 'Weekly'].map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tabButton,
                activeTab === tab && styles.activeTabButton,
              ]}>
              <Typography
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}>
                {tab}
              </Typography>
            </TouchableOpacity>
          ))}
        </View>

        {/* Chart */}
        <View style={{ width: Dimensions.get('screen').width * 0.90 }}>
          <LineChart
            lines={[
              {
                data: chartData.map((item, idx) => ({
                  y: item.value,
                  x: idx,
                  extraData: {
                    formattedValue: `${item.value}`,
                    formattedTime: item.label,
                  },
                })),
                activePointConfig: {
                  color: 'black',
                  showVerticalLine: true,
                },
                lineColor: '#F4A420',
                lineWidth: 5,
                curve: 'cardinal',
                activePointComponent: (point) => {
                  return (
                    <View style={styles.pointerContainer}>
                      <Text style={{ color: 'white', fontSize: 15 }}>
                        {point?.extraData?.formattedValue}
                      </Text>
                      <Text style={{ color: 'white', fontSize: 15 }}>
                        {point?.extraData?.formattedTime}
                      </Text>
                    </View>
                  );
                },
              },
            ]}
            backgroundColor={undefined}
            height={200}
            width={Dimensions.get('screen').width * 0.95}
          />
        </View>








        {/* Job Card */}
        <View style={styles.card}>
          <Typography style={styles.cardTitle}>Warehouse Shift</Typography>
          <Typography style={styles.cardSub}>Ethan Carter</Typography>

          <View style={styles.cardRow}>
            <Text>📅 Jul 10, 2025</Text>
          </View>
          <View style={styles.cardRow}>
            <Text>⏰ 08:00 AM – 04:00 PM</Text>
          </View>

          <View style={styles.cardRowSpace}>
            <Typography style={styles.cardAmount}>$ 10,000</Typography>
            <View style={styles.processedTag}>
              <Text style={{ color: '#1B453F', fontWeight: '600' }}>Processed</Text>
            </View>
          </View>
        </View>
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerEarning;

const styles = StyleSheet.create({
  heading: {
    fontSize: 18,
    fontWeight: '600'
  },
  commonRowSpace: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    marginTop: 15
  },
  tabsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    marginTop: 20
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#D5D7DA'
  },
  activeTabButton: {
    backgroundColor: '#F4A420',
  },
  tabText: {
    fontSize: 14,
    color: '#1B453F',
    fontWeight: '200',
  },
  activeTabText: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '400',
  },
  card: {
    marginTop: 20,
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardSub: {
    fontSize: 14,
    color: '#555',
    marginBottom: 10,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  cardRowSpace: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    alignItems: 'center'
  },
  cardAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  processedTag: {
    borderWidth: 1,
    borderColor: '#1B453F',
    borderRadius: 5,
    paddingVertical: 3,
    paddingHorizontal: 8,
    backgroundColor: '#EAFCEB'
  },

  pointerContainer: {
    backgroundColor: '#F4A420',
    padding: 10,
    width: 60,
    borderRadius: 5,
    justifyContent: 'center',
    alignItems: 'center'
  }
});
