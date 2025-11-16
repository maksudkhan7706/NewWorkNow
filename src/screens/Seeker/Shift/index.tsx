import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {NavigationProp} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import ShiftCard from './components/ShiftCard';
import {useGetSeekerShiftsQuery} from '@/services/shifts.service';
import {RootStackParamList} from '@/utils/intefaces';
import {formatDate} from '@/utils/functions';
import Feather from 'react-native-vector-icons/Feather';

const statusMap = {
  'Upcoming': 'upcoming' as const,
  'Applied': 'applied' as const,
  'Shortlisted': 'shortlisted' as const,
  'Completed': 'completed' as const,
};

const SeekerShift = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const tabBarHeight = useBottomTabBarHeight();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'applied' | 'shortlisted' | 'completed'>('upcoming');
  const [showRightFade, setShowRightFade] = useState(false);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const scrollViewRef = React.useRef<ScrollView>(null);

  const {data, isLoading, refetch, isFetching} = useGetSeekerShiftsQuery({
    status: activeTab,
    page: 1,
    limit: 50,
  });

  const tabs = ['Upcoming', 'Applied', 'Shortlisted', 'Completed'];

  return (
    <SeekerHeaderWrapper
      headerTitle="Shift Management"
      leftIconSource={require('@/assets/images/shiftManagement.png')}
    >
      <View style={styles.container}>
        {/* Tabs */}
        <View style={styles.tabsWrapper}>
          {showLeftFade && (
            <LinearGradient
              colors={['rgba(249, 250, 251, 1)', 'rgba(249, 250, 251, 0)']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={[styles.fadeGradient, styles.fadeLeft]}
            />
          )}
          <ScrollView
            ref={scrollViewRef}
            horizontal
            showsHorizontalScrollIndicator={true}
            onScroll={(event) => {
              const {contentOffset, contentSize, layoutMeasurement} = event.nativeEvent;
              const scrollX = contentOffset.x;
              const maxScrollX = contentSize.width - layoutMeasurement.width;
              
              setShowLeftFade(scrollX > 10);
              setShowRightFade(scrollX < maxScrollX - 10);
            }}
            onContentSizeChange={(width) => {
              const screenWidth = Dimensions.get('window').width;
              setShowRightFade(width > screenWidth - 32);
            }}
            contentContainerStyle={styles.tabsContainer}>
            {tabs.map(tab => {
              const tabKey = statusMap[tab as keyof typeof statusMap];
              return (
                <TouchableOpacity
                  key={tab}
                  onPress={() => setActiveTab(tabKey)}
                  style={[
                    styles.tabButton,
                    activeTab === tabKey && styles.activeTabButton,
                  ]}
                  activeOpacity={0.7}>
                  <Typography
                    style={[
                      styles.tabText,
                      activeTab === tabKey && styles.activeTabText,
                    ]}>
                    {tab}
                  </Typography>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          {showRightFade && (
            <LinearGradient
              colors={['rgba(249, 250, 251, 0)', 'rgba(249, 250, 251, 1)']}
              start={{x: 0, y: 0}}
              end={{x: 1, y: 0}}
              style={[styles.fadeGradient, styles.fadeRight]}
            />
          )}
        </View>

        {/* Count */}
        <View style={styles.countContainer}>
          <Typography style={styles.countText}>
            {data?.shifts?.length || 0} {data?.shifts?.length === 1 ? 'Shift' : 'Shifts'}
          </Typography>
        </View>

        {/* Shift list */}
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : (
          <FlatList
            data={data?.shifts || []}
            keyExtractor={item => item._id || item.shiftId}
            renderItem={({item}) => (
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('SeekerShiftDetails', {
                    shiftId: item._id || item.shiftId,
                  })
                }
                activeOpacity={0.8}>
                <ShiftCard
                  title={item.jobId?.jobTitle || 'N/A'}
                  name=""
                  date={
                    item.startDate
                      ? formatDate(item.startDate)
                      : 'Date TBD'
                  }
                  time={
                    item.startTime && item.endTime
                      ? `${item.startTime} - ${item.endTime}`
                      : 'Time TBD'
                  }
                  payment={`$${item.jobId?.jobAmount || 0}/${
                    item.jobId?.jobPaymentType || 'hour'
                  }`}
                  location={item.jobId?.jobWorkLocation || 'Location TBD'}
                  status={item.status || 'scheduled'}
                  shiftId={item._id || item.shiftId}
                />
              </TouchableOpacity>
            )}
            contentContainerStyle={[
              styles.listContent,
              {paddingBottom: tabBarHeight + 16},
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isFetching}
                onRefresh={refetch}
                colors={['#FCA311']}
                tintColor="#FCA311"
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Feather name="clock" size={64} color="#D1D5DB" />
                <Typography style={styles.emptyText}>
                  No shifts found
                </Typography>
                <Typography style={styles.emptySubtext}>
                  {activeTab === 'upcoming'
                    ? 'You have no upcoming shifts'
                    : activeTab === 'completed'
                    ? 'You have no completed shifts'
                    : 'No shifts match this filter'}
                </Typography>
              </View>
            }
          />
        )}
      </View>
    </SeekerHeaderWrapper>
  );
};

export default SeekerShift;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  tabsWrapper: {
    position: 'relative',
    backgroundColor: '#F9FAFB',
    paddingVertical: 12,
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 16,
  },
  fadeGradient: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 20,
    zIndex: 1,
    pointerEvents: 'none',
  },
  fadeLeft: {
    left: 0,
  },
  fadeRight: {
    right: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingBottom: 8,
    paddingRight: 8,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
  },
  activeTabButton: {
    backgroundColor: '#FCA311',
    borderColor: '#FCA311',
  },
  tabText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  countContainer: {
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 16,
    marginBottom: 12,
  },
  countText: {
    fontSize: 15,
    color: '#374151',
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: Dimensions.get('window').width < 375 ? 12 : 16,
    paddingTop: 8,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});
