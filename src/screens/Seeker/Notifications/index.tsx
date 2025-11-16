import React, {useState} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {showSuccessToast, showErrorToast} from '@/utils/toast';
import ConfirmationDialog from '@/components/ui/ConfirmationDialog';
import {useConfirmationDialog} from '@/hooks/useConfirmationDialog';
import {useNavigation} from '@react-navigation/native';
import Typography from '@/components/ui/Typography';
import Feather from 'react-native-vector-icons/Feather';
import SeekerHeaderWrapper from '@/components/wrapper/SeekerHeaderWrapper';
import {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
  Notification,
} from '@/services/notification.service';
import {formatDate} from '@/utils/functions';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const NotificationsScreen = () => {
  const navigation = useNavigation();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [page, setPage] = useState(1);

  const {data, isLoading, refetch, isFetching} = useGetNotificationsQuery({
    page,
    limit: 20,
    unreadOnly: filter === 'unread',
  });

  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead, {isLoading: isMarkingAll}] = useMarkAllAsReadMutation();
  const [deleteNotification] = useDeleteNotificationMutation();
  const deleteDialog = useConfirmationDialog();

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markAsRead(notificationId).unwrap();
    } catch (error: any) {
      showErrorToast('Failed to mark as read', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead().unwrap();
      showSuccessToast('All notifications marked as read');
      refetch();
    } catch (error: any) {
      showErrorToast('Failed to mark all as read', error);
    }
  };

  const handleDelete = async (notificationId: string) => {
    deleteDialog.showConfirmation({
      title: 'Delete Notification',
      message: 'Are you sure you want to delete this notification?',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
      icon: 'trash-2',
      onConfirm: async () => {
        try {
          await deleteNotification(notificationId).unwrap();
          showSuccessToast('Notification deleted successfully');
          refetch();
        } catch (error: any) {
          showErrorToast('Failed to delete notification', error);
        }
      },
    });
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'application_received':
      case 'application_shortlisted':
      case 'application_hired':
        return 'briefcase';
      case 'shift_assigned':
      case 'shift_cancelled':
        return 'clock';
      case 'payment_received':
      case 'payment_sent':
        return 'dollar-sign';
      case 'new_message':
        return 'message-circle';
      case 'job_posted':
        return 'file-text';
      case 'rating_received':
        return 'star';
      default:
        return 'bell';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'application_received':
      case 'application_shortlisted':
      case 'application_hired':
        return '#FCA311';
      case 'shift_assigned':
        return '#10B981';
      case 'shift_cancelled':
        return '#EF4444';
      case 'payment_received':
        return '#10B981';
      case 'payment_sent':
        return '#FCA311';
      case 'new_message':
        return '#3B82F6';
      case 'job_posted':
        return '#8B5CF6';
      case 'rating_received':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  const renderNotification = (notification: Notification) => {
    const iconName = getNotificationIcon(notification.type);
    const iconColor = getNotificationColor(notification.type);
    const isUnread = !notification.read;

    return (
      <TouchableOpacity
        key={notification._id}
        style={[styles.notificationCard, isUnread && styles.unreadCard]}
        activeOpacity={0.7}
        onPress={() => {
          if (isUnread) {
            handleMarkAsRead(notification._id);
          }
          // TODO: Navigate to related screen based on notification type
        }}>
        <View style={styles.notificationContent}>
          <View
            style={[
              styles.iconContainer,
              {backgroundColor: `${iconColor}15`},
            ]}>
            <Feather name={iconName} size={20} color={iconColor} />
          </View>
          <View style={styles.textContainer}>
            <View style={styles.notificationHeader}>
              <Typography style={[styles.title, isUnread && styles.unreadTitle]}>
                {notification.title}
              </Typography>
              {isUnread && <View style={styles.unreadDot} />}
            </View>
            <Typography style={styles.message} numberOfLines={2}>
              {notification.message}
            </Typography>
            <Typography style={styles.time}>
              {dayjs(notification.createdAt).fromNow()}
            </Typography>
          </View>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(notification._id)}
          activeOpacity={0.7}>
          <Feather name="x" size={16} color="#9CA3AF" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <>
      <SeekerHeaderWrapper
      headerTitle="Notifications"
      leftIcon="bell"
      showBackButton={true}
      showNotification={false}>
      <View style={styles.container}>
        {/* Filter Tabs */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.activeFilterTab]}
            onPress={() => {
              setFilter('all');
              setPage(1);
            }}
            activeOpacity={0.7}>
            <Typography
              style={[styles.filterText, filter === 'all' && styles.activeFilterText]}>
              All
            </Typography>
            {data && data.unreadCount > 0 && filter === 'all' && (
              <View style={styles.badge}>
                <Typography style={styles.badgeText}>{data.unreadCount}</Typography>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'unread' && styles.activeFilterTab]}
            onPress={() => {
              setFilter('unread');
              setPage(1);
            }}
            activeOpacity={0.7}>
            <Typography
              style={[styles.filterText, filter === 'unread' && styles.activeFilterText]}>
              Unread
            </Typography>
            {data && data.unreadCount > 0 && filter === 'unread' && (
              <View style={styles.badge}>
                <Typography style={styles.badgeText}>{data.unreadCount}</Typography>
              </View>
            )}
          </TouchableOpacity>
          {data && data.unreadCount > 0 && (
            <TouchableOpacity
              style={styles.markAllButton}
              onPress={handleMarkAllAsRead}
              disabled={isMarkingAll}
              activeOpacity={0.7}>
              {isMarkingAll ? (
                <ActivityIndicator size="small" color="#FCA311" />
              ) : (
                <Typography style={styles.markAllText}>Mark all read</Typography>
              )}
            </TouchableOpacity>
          )}
        </View>

        {/* Notifications List */}
        {isLoading ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#FCA311" />
          </View>
        ) : data && data.notifications.length > 0 ? (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl
                refreshing={isFetching}
                onRefresh={() => {
                  setPage(1);
                  refetch();
                }}
                colors={['#FCA311']}
                tintColor="#FCA311"
              />
            }
            showsVerticalScrollIndicator={false}>
            {data.notifications.map(notification => renderNotification(notification))}
          </ScrollView>
        ) : (
          <View style={styles.emptyContainer}>
            <Feather name="bell-off" size={64} color="#D1D5DB" />
            <Typography style={styles.emptyText}>
              {filter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
            </Typography>
            <Typography style={styles.emptySubtext}>
              {filter === 'unread'
                ? 'You\'re all caught up!'
                : 'You\'ll see notifications here when you receive them'}
            </Typography>
          </View>
        )}
      </View>
    </SeekerHeaderWrapper>
      <ConfirmationDialog
        visible={deleteDialog.visible}
        onClose={deleteDialog.hideConfirmation}
        onConfirm={deleteDialog.handleConfirm}
        title={deleteDialog.options?.title || ''}
        message={deleteDialog.options?.message || ''}
        confirmText={deleteDialog.options?.confirmText}
        cancelText={deleteDialog.options?.cancelText}
        variant={deleteDialog.options?.variant}
        icon={deleteDialog.options?.icon}
        loading={deleteDialog.loading}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  filterContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 8,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    gap: 6,
  },
  activeFilterTab: {
    backgroundColor: '#FCA311',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  activeFilterText: {
    color: '#fff',
    fontWeight: '600',
  },
  badge: {
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  markAllButton: {
    marginLeft: 'auto',
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  markAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FCA311',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
    gap: 12,
  },
  notificationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#FCA311',
    backgroundColor: '#FFF7E6',
  },
  notificationContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  unreadTitle: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FCA311',
    marginLeft: 8,
  },
  message: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 6,
  },
  time: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 100,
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
    lineHeight: 20,
  },
});

export default NotificationsScreen;

