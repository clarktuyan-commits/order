import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Button,
    KeyboardAvoidingView,
    Modal,
    Platform,
    SafeAreaView,
    SectionList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import SearchBar from '../components/SearchBar';


interface OrderItem {
    id: string;
    name: string;
    qty: number;
    price: number;
    emoji: string;
}

interface Order {
    id: string;
    date: string;
    status: 'pending' | 'preparing' | 'delivered' | 'cancelled';
    items: OrderItem[];
    total: number;
    eta?: string;
}


const INITIAL_ORDERS: Order[] = [
    {
        id: '#ORD-1042',
        date: 'Feb 21, 2025 · 6:30 PM',
        status: 'pending',
        eta: '25–35 mins',
        items: [
            { id: '1', name: 'Smash Burger', qty: 2, price: 12.99, emoji: '🍔' },
            { id: '5', name: 'Lava Cake', qty: 1, price: 8.99, emoji: '🍰' },
        ],
        total: 34.97,
    },
    {
        id: '#ORD-1039',
        date: 'Feb 18, 2025 · 7:15 PM',
        status: 'delivered',
        items: [
            { id: '3', name: 'Dragon Sushi Roll', qty: 2, price: 18.0, emoji: '🍱' },
            { id: '4', name: 'Truffle Pasta', qty: 1, price: 16.99, emoji: '🍝' },
        ],
        total: 52.99,
    },
    {
        id: '#ORD-1037',
        date: 'Feb 15, 2025 · 1:00 PM',
        status: 'delivered',
        items: [
            { id: '2', name: 'Margherita Pizza', qty: 1, price: 14.5, emoji: '🍕' },
        ],
        total: 14.5,
    },
    {
        id: '#ORD-1034',
        date: 'Feb 10, 2025 · 8:00 PM',
        status: 'cancelled',
        items: [
            { id: '6', name: 'BBQ Bacon Burger', qty: 3, price: 15.5, emoji: '🥩' },
        ],
        total: 46.5,
    },
];

const STATUS_CONFIG: Record<
    Order['status'],
    { label: string; color: string; bg: string; icon: string }
> = {
    pending: { label: 'Pending', color: '#f5a623', bg: 'rgba(245,166,35,0.12)', icon: '🕐' },
    preparing: { label: 'Preparing', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', icon: '👨‍🍳' },
    delivered: { label: 'Delivered', color: '#4caf7d', bg: 'rgba(76,175,125,0.12)', icon: '✅' },
    cancelled: { label: 'Cancelled', color: '#e8472a', bg: 'rgba(232,71,42,0.12)', icon: '❌' },
};


export default function OrdersScreen() {
    const router = useRouter();

    const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
    const [search, setSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'all' | Order['status']>('all');
    const [detailOrder, setDetailOrder] = useState<Order | null>(null);
    const [detailVisible, setDetailVisible] = useState(false);
    const [feedback, setFeedback] = useState('');


    const filtered = orders.filter((o) => {
        const matchTab = activeTab === 'all' || o.status === activeTab;
        const matchSearch =
            o.id.toLowerCase().includes(search.toLowerCase()) ||
            o.items.some((i) =>
                i.name.toLowerCase().includes(search.toLowerCase())
            );
        return matchTab && matchSearch;
    });

    const sections = [
        {
            title: `${activeTab === 'all' ? 'All' : STATUS_CONFIG[activeTab as Order['status']]?.label} Orders (${filtered.length})`,
            data: filtered,
        },
    ];


    const handleReorder = (order: Order) => {
        Alert.alert(
            '🔄 Reorder',
            `Place the same order again?\n\nItems:\n${order.items.map(i => `• ${i.emoji} ${i.name} x${i.qty}`).join('\n')}\n\nTotal: $${order.total.toFixed(2)}`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: () => {
                        const newOrder: Order = {
                            id: `#ORD-${1043 + orders.length}`,
                            date: 'Just now',
                            status: 'pending',
                            eta: '25–35 mins',
                            items: order.items,
                            total: order.total,
                        };
                        setOrders((prev) => [newOrder, ...prev]);
                        Alert.alert('✅ Order Placed!', `${newOrder.id} is being prepared.\nEstimated delivery: ${newOrder.eta}`);
                    },
                },
            ]
        );
    };

    const handleCancelOrder = (order: Order) => {
        Alert.alert(
            '❌ Cancel Order',
            `Are you sure you want to cancel ${order.id}?`,
            [
                { text: 'No, Keep It', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: () => {
                        setOrders((prev) =>
                            prev.map((o) =>
                                o.id === order.id ? { ...o, status: 'cancelled' } : o
                            )
                        );
                        Alert.alert('Order Cancelled', `${order.id} has been cancelled.`);
                    },
                },
            ]
        );
    };

    const handleFeedbackSubmit = () => {
        if (!feedback.trim()) {
            Alert.alert('Empty Feedback', 'Please write your feedback first!');
            return;
        }
        Alert.alert('⭐ Thank You!', `Your feedback: "${feedback}"\n\nWe appreciate it!`);
        setFeedback('');
    };

    const openDetail = (order: Order) => {
        setDetailOrder(order);
        setDetailVisible(true);
    };

    const renderOrder = ({ item }: { item: Order }) => {
        const cfg = STATUS_CONFIG[item.status];
        return (
            <TouchableOpacity
                style={styles.orderCard}
                onPress={() => openDetail(item)}
                activeOpacity={0.85}
            >
                <View style={styles.orderHeader}>
                    <View>
                        <Text style={styles.orderId}>{item.id}</Text>
                        <Text style={styles.orderDate}>{item.date}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                        <Text style={[styles.statusText, { color: cfg.color }]}>
                            {cfg.icon} {cfg.label}
                        </Text>
                    </View>
                </View>

                <View style={styles.orderItemsWrap}>
                    {item.items.map((it) => (
                        <View key={it.id} style={styles.orderItemRow}>
                            <Text style={styles.orderItemEmoji}>{it.emoji}</Text>
                            <Text style={styles.orderItemName} numberOfLines={1}>{it.name}</Text>
                            <View style={styles.qtyTag}>
                                <Text style={styles.qtyTagText}>×{it.qty}</Text>
                            </View>
                            <Text style={styles.orderItemPrice}>
                                ${(it.price * it.qty).toFixed(2)}
                            </Text>
                        </View>
                    ))}
                </View>

                {item.status === 'pending' && item.eta && (
                    <View style={styles.etaRow}>
                        <Text style={styles.etaText}>⏱️ Estimated delivery: {item.eta}</Text>
                    </View>
                )}

                <View style={styles.orderTotal}>
                    <Text style={styles.orderTotalLabel}>Order Total</Text>
                    <Text style={styles.orderTotalAmount}>${item.total.toFixed(2)}</Text>
                </View>

                <View style={styles.orderActions}>
                    {(item.status === 'delivered' || item.status === 'cancelled') && (
                        <TouchableOpacity
                            style={styles.reorderBtn}
                            onPress={() => handleReorder(item)}
                        >
                            <Text style={styles.reorderBtnText}>🔄 Reorder</Text>
                        </TouchableOpacity>
                    )}
                    {item.status === 'pending' && (
                        <TouchableOpacity
                            style={styles.cancelBtn}
                            onPress={() => handleCancelOrder(item)}
                        >
                            <Text style={styles.cancelBtnText}>❌ Cancel</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        style={styles.detailBtn}
                        onPress={() => openDetail(item)}
                    >
                        <Text style={styles.detailBtnText}>Details →</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        );
    };


    return (
        <SafeAreaView style={styles.safe}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>My Orders</Text>
                    <Text style={styles.headerSub}>{orders.length} total orders</Text>
                </View>

                <SearchBar
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search by order ID or item..."
                />

                <View style={styles.tabsRow}>
                    {(['all', 'pending', 'delivered', 'cancelled'] as const).map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tab, activeTab === tab && styles.tabActive]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text
                                style={[styles.tabText, activeTab === tab && styles.tabTextActive]}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <SectionList
                    sections={sections}
                    keyExtractor={(item) => item.id}
                    renderSectionHeader={({ section }) => (
                        <Text style={styles.sectionHeader}>{section.title}</Text>
                    )}
                    renderItem={renderOrder}
                    showsVerticalScrollIndicator={false}
                    ListFooterComponent={
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        >
                            <View style={styles.feedbackCard}>
                                <Text style={styles.feedbackTitle}>💬 Share Feedback</Text>
                                <TextInput
                                    style={styles.feedbackInput}
                                    placeholder="How was your experience?"
                                    placeholderTextColor="#7a7265"
                                    value={feedback}
                                    onChangeText={setFeedback}
                                    multiline
                                    numberOfLines={3}
                                    selectionColor="#f5a623"
                                    textAlignVertical="top"
                                />
                                <TouchableOpacity
                                    style={styles.feedbackSubmitBtn}
                                    onPress={handleFeedbackSubmit}
                                >
                                    <Text style={styles.feedbackSubmitText}>Submit Feedback</Text>
                                </TouchableOpacity>
                                <Button
                                    title="Clear"
                                    color="#7a7265"
                                    onPress={() => setFeedback('')}
                                />
                            </View>

                            <TouchableOpacity
                                style={styles.backBtn}
                                onPress={() => router.back()}
                            >
                                <Text style={styles.backBtnText}>← Back to Home</Text>
                            </TouchableOpacity>
                            <View style={{ height: 40 }} />
                        </KeyboardAvoidingView>
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyWrap}>
                            <Text style={styles.emptyIcon}>📭</Text>
                            <Text style={styles.emptyTitle}>No orders found</Text>
                            <Text style={styles.emptySub}>Try a different filter or search term.</Text>
                        </View>
                    }
                />
            </KeyboardAvoidingView>

            <Modal
                visible={detailVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setDetailVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHandle} />

                        {detailOrder && (
                            <>
                                <Text style={styles.modalOrderId}>{detailOrder.id}</Text>
                                <Text style={styles.modalOrderDate}>{detailOrder.date}</Text>

                                <View
                                    style={[
                                        styles.modalStatusBadge,
                                        { backgroundColor: STATUS_CONFIG[detailOrder.status].bg },
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.modalStatusText,
                                            { color: STATUS_CONFIG[detailOrder.status].color },
                                        ]}
                                    >
                                        {STATUS_CONFIG[detailOrder.status].icon}{' '}
                                        {STATUS_CONFIG[detailOrder.status].label}
                                    </Text>
                                </View>

                                <Text style={styles.modalSectionLabel}>Items Ordered</Text>
                                {detailOrder.items.map((it) => (
                                    <View key={it.id} style={styles.modalItemRow}>
                                        <Text style={styles.modalItemEmoji}>{it.emoji}</Text>
                                        <Text style={styles.modalItemName}>{it.name}</Text>
                                        <Text style={styles.modalItemMeta}>
                                            ×{it.qty}  ${(it.price * it.qty).toFixed(2)}
                                        </Text>
                                    </View>
                                ))}

                                <View style={styles.modalDivider} />
                                <View style={styles.modalTotalRow}>
                                    <Text style={styles.modalTotalLabel}>Total Paid</Text>
                                    <Text style={styles.modalTotalAmount}>
                                        ${detailOrder.total.toFixed(2)}
                                    </Text>
                                </View>

                                {detailOrder.status === 'pending' && detailOrder.eta && (
                                    <Text style={styles.modalEta}>
                                        ⏱️ Estimated delivery: {detailOrder.eta}
                                    </Text>
                                )}

                                <TouchableOpacity
                                    style={styles.modalCloseBtn}
                                    onPress={() => {
                                        setDetailVisible(false);
                                        Alert.alert('Modal Closed', 'Order details modal was closed.');
                                    }}
                                >
                                    <Text style={styles.modalCloseBtnText}>Close</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#0f0d0b' },


    header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
    headerTitle: { fontSize: 26, fontWeight: '800', color: '#f0ebe3' },
    headerSub: { fontSize: 12, color: '#7a7265', marginTop: 2 },

    tabsRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 8,
    },
    tab: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 30,
        borderWidth: 1.5,
        borderColor: '#2e2a24',
        backgroundColor: 'transparent',
    },
    tabActive: {
        borderColor: '#f5a623',
        backgroundColor: 'rgba(245,166,35,0.1)',
    },
    tabText: { fontSize: 12, fontWeight: '500', color: '#7a7265' },
    tabTextActive: { color: '#f5a623' },

    sectionHeader: {
        fontSize: 13,
        fontWeight: '600',
        color: '#7a7265',
        paddingHorizontal: 20,
        paddingVertical: 8,
        backgroundColor: '#0f0d0b',
        letterSpacing: 0.5,
    },

    orderCard: {
        marginHorizontal: 16,
        marginBottom: 14,
        backgroundColor: '#1a1714',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#2e2a24',
        overflow: 'hidden',
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#2e2a24',
    },
    orderId: { fontSize: 14, fontWeight: '700', color: '#f0ebe3' },
    orderDate: { fontSize: 11, color: '#7a7265', marginTop: 2 },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    statusText: { fontSize: 11, fontWeight: '700' },

    orderItemsWrap: { padding: 14, gap: 8 },
    orderItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    orderItemEmoji: { fontSize: 18 },
    orderItemName: { flex: 1, fontSize: 13, color: '#f0ebe3', fontWeight: '500' },
    qtyTag: {
        backgroundColor: '#242019',
        borderRadius: 6,
        paddingHorizontal: 7,
        paddingVertical: 2,
    },
    qtyTagText: { fontSize: 11, fontWeight: '700', color: '#f5a623' },
    orderItemPrice: { fontSize: 13, color: '#7a7265', width: 55, textAlign: 'right' },


    etaRow: {
        marginHorizontal: 14,
        marginBottom: 10,
        backgroundColor: 'rgba(245,166,35,0.08)',
        borderRadius: 10,
        padding: 8,
    },
    etaText: { fontSize: 12, color: '#f5a623', fontWeight: '500' },


    orderTotal: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#2e2a24',
    },
    orderTotalLabel: { fontSize: 14, fontWeight: '600', color: '#7a7265' },
    orderTotalAmount: { fontSize: 16, fontWeight: '800', color: '#f5a623' },


    orderActions: {
        flexDirection: 'row',
        padding: 12,
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: '#2e2a24',
    },
    reorderBtn: {
        flex: 1,
        backgroundColor: '#f5a623',
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
    },
    reorderBtnText: { color: '#000', fontSize: 13, fontWeight: '700' },
    cancelBtn: {
        flex: 1,
        backgroundColor: 'rgba(232,71,42,0.12)',
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e8472a',
    },
    cancelBtnText: { color: '#e8472a', fontSize: 13, fontWeight: '700' },
    detailBtn: {
        flex: 1,
        backgroundColor: '#242019',
        borderRadius: 12,
        paddingVertical: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2e2a24',
    },
    detailBtnText: { color: '#f0ebe3', fontSize: 13, fontWeight: '600' },

    feedbackCard: {
        marginHorizontal: 16,
        marginTop: 16,
        backgroundColor: '#1a1714',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#2e2a24',
        padding: 16,
    },
    feedbackTitle: { fontSize: 16, fontWeight: '700', color: '#f0ebe3', marginBottom: 12 },
    feedbackInput: {
        borderWidth: 1,
        borderColor: '#2e2a24',
        borderRadius: 12,
        padding: 12,
        color: '#f0ebe3',
        fontSize: 14,
        backgroundColor: '#242019',
        minHeight: 80,
        marginBottom: 10,
    },
    feedbackSubmitBtn: {
        backgroundColor: '#f5a623',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
        marginBottom: 8,
    },
    feedbackSubmitText: { color: '#000', fontWeight: '700', fontSize: 14 },

    backBtn: {
        marginHorizontal: 16,
        marginTop: 14,
        backgroundColor: '#1a1714',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#2e2a24',
        paddingVertical: 14,
        alignItems: 'center',
    },
    backBtnText: { color: '#f0ebe3', fontWeight: '600', fontSize: 14 },

    emptyWrap: { alignItems: 'center', paddingVertical: 40 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: '#f0ebe3' },
    emptySub: { fontSize: 13, color: '#7a7265', marginTop: 4 },


    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.78)',
        justifyContent: 'flex-end',
    },
    modalSheet: {
        backgroundColor: '#1a1714',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingBottom: 40,
        borderTopWidth: 1,
        borderColor: '#2e2a24',
    },
    modalHandle: {
        width: 36,
        height: 4,
        backgroundColor: '#2e2a24',
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 20,
    },
    modalOrderId: { fontSize: 22, fontWeight: '800', color: '#f0ebe3' },
    modalOrderDate: { fontSize: 12, color: '#7a7265', marginTop: 2, marginBottom: 14 },
    modalStatusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginBottom: 20,
    },
    modalStatusText: { fontSize: 13, fontWeight: '700' },
    modalSectionLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#7a7265',
        marginBottom: 10,
        letterSpacing: 0.5,
    },
    modalItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 10,
    },
    modalItemEmoji: { fontSize: 22 },
    modalItemName: { flex: 1, fontSize: 14, color: '#f0ebe3', fontWeight: '500' },
    modalItemMeta: { fontSize: 13, color: '#7a7265' },
    modalDivider: { height: 1, backgroundColor: '#2e2a24', marginVertical: 14 },
    modalTotalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    modalTotalLabel: { fontSize: 15, fontWeight: '600', color: '#7a7265' },
    modalTotalAmount: { fontSize: 22, fontWeight: '800', color: '#f5a623' },
    modalEta: { fontSize: 13, color: '#f5a623', marginBottom: 16 },
    modalCloseBtn: {
        backgroundColor: '#242019',
        borderRadius: 14,
        paddingVertical: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#2e2a24',
    },
    modalCloseBtnText: { color: '#f0ebe3', fontWeight: '600', fontSize: 14 },
});