import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Pressable,
  ListRenderItem,
  RefreshControl,
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import {NavigationProp, useNavigation} from '@react-navigation/native';

import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {useDispatch, useSelector} from 'react-redux';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {
  useFetchApplicationsQuery,
  useLazyFetchApplicationsQuery,
} from '@/services/application.service';
import {
  Application,
  ApplicationStatus,
  ApplicationStatusColor,
} from '@/types/application';
import {formatDate} from '@/utils/functions';
import {RootStackParamList} from '@/utils/intefaces';

const ApplicationManagement: React.FC = () => {
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  const [search, setSearch] = useState('');
  const page = useSelector(selectCurrentPage);

  const [menuVisible, setMenuVisible] = useState(false);
  const dispatch = useDispatch();

  const {data, isFetching, refetch} = useFetchApplicationsQuery({
    page,
    limit: 10,
    search,
  });

  const [triggerFetch] = useLazyFetchApplicationsQuery();

  useEffect(() => {
    if (search.trim() === '') return;

    dispatch(setPage(1));

    const handler = setTimeout(() => {
      triggerFetch({page: 1, limit: 10, search}); // ✅ Explicit new page
    }, 400);

    return () => clearTimeout(handler);
  }, [search, triggerFetch]);

  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  const renderItem: ListRenderItem<Application> = ({item}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        navigation.navigate('ApplicationDetails', {
          applicationId: item.applicationId,
        });
      }}
      activeOpacity={0.7}>
      <View style={{flexDirection: 'row', marginTop: 4}}>
        <Typography style={styles.userDetails}>Worker Name: </Typography>
        <Typography style={styles.jobTitle}>{item.applicantName}</Typography>
      </View>

      <View style={{flexDirection: 'row', marginTop: 4}}>
        <Typography style={styles.userDetails}>Application Date: </Typography>
        <Typography style={styles.jobTitle}>
          {formatDate(item.appliedAt)}
        </Typography>
      </View>

      <View style={{flexDirection: 'row', marginTop: 4}}>
        <Typography style={styles.userDetails}>Status: </Typography>
        <Typography
          style={[
            styles.jobTitle,
            {
              textTransform: 'capitalize',
            },
          ]}>
          {item?.applicationStatus}
        </Typography>
      </View>
      <View style={{flexDirection: 'row', marginTop: 4}}>
        <Typography style={styles.userDetails}>Job Description: </Typography>
        <Typography style={styles.jobTitle}>{item.jobDescription}</Typography>
      </View>
    </TouchableOpacity>
  );

  console.log('ApplicationManagement data ', data);

  return (
    <DrawerHeaderWrapper headerTitle="Application Management">
      <View style={styles.container}>
        <Typography style={styles.heading}>Application Listings</Typography>

        <View style={styles.topRow}>
          <Typography style={styles.count}>
            Total {data?.applications?.length} found
          </Typography>

          <View style={styles.searchBox}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search here"
              placeholderTextColor="#A9A9A9"
              value={search}
              onChangeText={setSearch}
            />
            {search.trim() === '' ? (
              <Feather name="search" size={18} color="#A9A9A9" />
            ) : (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Feather name="x-circle" size={18} color="#A9A9A9" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <FlatList
          data={data?.applications ?? []}
          keyExtractor={item => item.applicationId}
          renderItem={renderItem}
          onEndReached={data?.hasMore ? loadMore : undefined}
          onEndReachedThreshold={0.4}
          contentContainerStyle={[
            styles.listContent,
            {paddingBottom: tabBarHeight + 16},
          ]}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && page === 1}
              onRefresh={() => {
                dispatch(setPage(1));
                refetch();
              }}
              colors={['#FCA311']}
              tintColor="#FCA311"
            />
          }
          ListFooterComponent={
            isFetching && page > 1 ? (
              <Typography style={styles.loading}>Loading…</Typography>
            ) : !data?.hasMore && data?.applications?.length ? (
              <Typography style={styles.end}>— End of list —</Typography>
            ) : null
          }
          ListEmptyComponent={
            <Typography style={styles.empty}>
              {search ? 'No matching applications found!' : 'No applications found!'}
            </Typography>
          }
          showsVerticalScrollIndicator={false}
        />

        <Modal
          transparent
          visible={menuVisible}
          animationType="fade"
          onRequestClose={() => setMenuVisible(false)}>
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setMenuVisible(false)}>
            <View style={styles.menuBox}>
              {['View', 'Edit', 'Duplicate', 'Close'].map(action => (
                <TouchableOpacity
                  key={action}
                  style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                  }}>
                  <Typography style={styles.menuText}>{action}</Typography>
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Modal>
      </View>
    </DrawerHeaderWrapper>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  container: {flex: 1, padding: 12, backgroundColor: '#fff'},

  heading: {fontSize: 20, fontWeight: '600', color: '#333', marginBottom: 8},

  topRow: {flexDirection: 'row', alignItems: 'center', marginVertical: 10},
  count: {marginRight: 10, fontSize: 14, color: '#555'},

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: {flex: 1, fontSize: 14, color: '#000'},

  listContent: {paddingBottom: 20},
  end: {fontSize: 13, color: '#aaa', textAlign: 'center', marginVertical: 8},

  card: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.06,
    shadowRadius: 4,
    position: 'relative',
  },
  jobTitle: {fontSize: 15, fontWeight: '600', color: '#222'},
  userDetails: {fontSize: 14, color: '#555', marginTop: 2},
  status: {fontSize: 14, fontWeight: '500'},
  meta: {fontSize: 13, color: '#444'},
  moreIcon: {position: 'absolute', top: 14, right: 14},

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    width: 200,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
  },
  menuText: {fontSize: 14, color: '#333'},

  empty: {fontSize: 16, color: '#999', textAlign: 'center', marginTop: 40},
  loading: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginVertical: 8,
  },
});

export default ApplicationManagement;
