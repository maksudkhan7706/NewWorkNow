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
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';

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

const ApplicationManagement: React.FC = () => {
  const tabBarHeight = useBottomTabBarHeight();

  const [search, setSearch] = useState('');
  const page = useSelector(selectCurrentPage);

  const [menuVisible, setMenuVisible] = useState(false);
  const dispatch = useDispatch();

  const {data, isFetching} = useFetchApplicationsQuery({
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
    <View style={styles.card}>
      <Typography style={styles.jobTitle}>{item.applicantName}</Typography>
      <Typography
        style={[
          styles.status,
          {
            textTransform: 'capitalize',
            color:
              ApplicationStatusColor[
                ApplicationStatus[
                  item.applicationStatus
                ] as keyof typeof ApplicationStatusColor
              ] || '#9E9E9E',
          },
        ]}>
        {ApplicationStatus[item.applicationStatus]}
      </Typography>
      <Typography style={styles.meta}>
        Application Date: {formatDate(item.appliedAt)}
      </Typography>
      <Typography style={styles.meta}>Rating & Reviews: 0</Typography>
    </View>
  );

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
          ListFooterComponent={
            isFetching ? (
              <Typography style={styles.loading}>Loading…</Typography>
            ) : !data?.hasMore ? (
              <Typography style={styles.end}>— End of list —</Typography>
            ) : null
          }
          ListEmptyComponent={
            <Typography style={styles.empty}>No applications found!</Typography>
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
  jobTitle: {fontSize: 16, fontWeight: '600', color: '#222'},
  status: {fontSize: 14, marginVertical: 4, fontWeight: '500'},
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
