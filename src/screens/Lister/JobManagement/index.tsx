import React, {useState, useMemo, useEffect} from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Pressable,
  ListRenderItem,
  Alert,
  RefreshControl,
} from 'react-native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Feather from 'react-native-vector-icons/Feather';
import DrawerHeaderWrapper from '@/components/wrapper/DrawerHeaderWrapper';
import Typography from '@/components/ui/Typography';
import CustomButton from '@/components/ui/CustomButton';
import {useFetchJobsQuery, useLazyFetchJobsQuery} from '@/services/job.service';
import {nextPage, setPage} from '@/store/slices/pagination.slice';
import {useDispatch, useSelector} from 'react-redux';
import {Job, JobStatus, JobStatusColor} from '@/types/job';
import {selectCurrentPage} from '@/store/slices/pagination.selector';
import {formatDate} from '@/utils/functions';
import {
  DrawerActions,
  NavigationProp,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {RootStackParamList} from '@/utils/intefaces';

const JobManagement: React.FC = () => {
  const isFocused = useIsFocused();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [search, setSearch] = useState('');
  const page = useSelector(selectCurrentPage);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const dispatch = useDispatch();
  const [triggerFetch] = useLazyFetchJobsQuery();
  const {data, isFetching, refetch} = useFetchJobsQuery(
    {page, limit: 10, search},
    {skip: false},
  );

  const loadMore = () => {
    if (!isFetching && data?.hasMore) {
      dispatch(nextPage());
    }
  };

  //on focus screen latest data fetch
  useEffect(() => {
    if (isFocused) {
      refetch(); 
    }
  }, [isFocused, refetch]);

  useEffect(() => {
    if (search.trim() === '') return;

    dispatch(setPage(1));

    const handler = setTimeout(() => {
      triggerFetch({page: 1, limit: 10, search}); // ✅ Explicit new page
    }, 400);

    return () => clearTimeout(handler);
  }, [search, triggerFetch]);

  const renderItem: ListRenderItem<Job> = ({item}) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        navigation.navigate('JobDetails', {jobId: item._id});
      }}
      activeOpacity={0.7}>
      <Typography style={styles.jobTitle}>{item.jobTitle}</Typography>
      <Typography
        style={[
          styles.status,
          {
            textTransform: 'capitalize',
            color:
              JobStatusColor[
                item.status.toUpperCase() as keyof typeof JobStatusColor
              ] || '#9E9E9E',
          },
        ]}>
        {item.status}
      </Typography>
      <Typography style={styles.meta}>
        Posted: {formatDate(item.createdAt)}
      </Typography>
      <Typography style={styles.meta}>
        Applicants: {item.applicantsCount}
      </Typography>
      <TouchableOpacity
        style={styles.moreIcon}
        onPress={e => {
          e.stopPropagation();
          setSelectedJobId(item._id);
          setMenuVisible(true);
        }}>
        <Feather name="more-vertical" size={20} color="#333" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
console.log('data =========>>>>>',data);

  return (
    <DrawerHeaderWrapper headerTitle="Job Management">
      <View style={styles.container}>
        <Typography style={styles.heading}>Job Listings</Typography>

        <CustomButton
          title="Create A New Job"
          onPress={() => {
            navigation.navigate('CreateNewJobSection');
            navigation.dispatch(DrawerActions.closeDrawer());
          }}
        />

        <View style={styles.topRow}>
          <Typography style={styles.count}>
            Total {data?.jobs?.length} found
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
          data={data?.jobs ?? []}
          keyExtractor={item => item._id}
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
            ) : !data?.hasMore && data?.jobs?.length ? (
              <Typography style={styles.end}>— End of list —</Typography>
            ) : null
          }
          ListEmptyComponent={
            <Typography style={styles.empty}>
              {search ? 'No matching jobs found!' : 'No jobs found!'}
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
                    if (selectedJobId) {
                      if (action === 'View') {
                        navigation.navigate('JobDetails', {jobId: selectedJobId});
                      } else if (action === 'Edit') {
                        // TODO: Navigate to update screen
                        // navigation.navigate('UpdateJob', {jobId: selectedJobId});
                      } else if (action === 'Close') {
                        // TODO: Implement close job functionality
                      }
                    }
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

export default JobManagement;