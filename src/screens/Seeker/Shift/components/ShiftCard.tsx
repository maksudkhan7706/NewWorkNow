import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';

interface ShiftCardProps {
    title: string;
    name: string;
    date: string;
    time: string;
    payment: string;
    location: string;
    status?: string;
}

const ShiftCard: React.FC<ShiftCardProps> = ({
    title,
    name,
    date,
    time,
    payment,
    location,
    status = 'Confirmed',
}) => {
    return (
        <View style={styles.card}>
            {/* Title + 3 dots */}
            <View style={styles.headerRow}>
                <Text style={styles.title}>{title}</Text>
                <Image
                    source={require('@/assets/images/threedot.png')}
                    style={styles.threeDotIcon}
                />
            </View>

            {/* Name */}
            <Text style={styles.name}>{name}</Text>

            {/* Date */}
            <View style={styles.row}>
                <Image
                    source={require('@/assets/images/calendarIcon.png')}
                    style={styles.icon}
                />
                <Text style={styles.text}>{date}</Text>
            </View>

            {/* Time */}
            <View style={styles.row}>
                <Image
                    source={require('@/assets/images/timeClock.png')}
                    style={styles.icon}
                />
                <Text style={styles.text}>{time}</Text>
            </View>

            {/* Payment */}
            <View style={styles.row}>
                <Image
                    source={require('@/assets/images/paySign.png')}
                    style={styles.icon}
                />
                <Text style={styles.text}>{payment}</Text>
            </View>

            {/* Location + Confirm button */}
            <View style={styles.row}>
                <Image
                    source={require('@/assets/images/location.png')}
                    style={styles.icon}
                />
                <Text style={[styles.text, { flex: 1 }]}>{location}</Text>

                <TouchableOpacity style={styles.confirmButton}>
                    <Text style={styles.confirmText}>{status}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default ShiftCard;

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        marginVertical: 8,
        marginHorizontal: 10,
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 16,
        fontWeight: '400',
        color: '#1F2937',
        textDecorationLine: 'underline'
    },
    threeDotIcon: {
        width: 18,
        height: 18,
        resizeMode: 'contain',
    },
    name: {
        fontSize: 12,
        fontWeight: '300',
        marginVertical: 6,
        color: '#1F2937',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
    },
    icon: {
        width: 16,
        height: 16,
        marginRight: 8,
        resizeMode: 'contain',
    },
    text: {
        fontSize: 16,
        color: '#1F2937',
        fontWeight: '400'
    },
    confirmButton: {
        borderWidth: 1,
        borderColor: '#3B82F6',
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    confirmText: {
        color: '#3B82F6',
        fontSize: 12,
        fontWeight: '600',
    },
});
