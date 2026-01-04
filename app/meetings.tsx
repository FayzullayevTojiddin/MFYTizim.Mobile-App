import { getMeets, Meet } from "@/api/profile";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { Card, IconButton } from "react-native-paper";

export default function Meetings() {
    const router = useRouter();
    const [meets, setMeets] = useState<Meet[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadMeets();
    }, []);

    const loadMeets = async () => {
        try {
            setRefreshing(true);
            const data = await getMeets();
            setMeets(data || []);
        } catch (e) {
            console.error("Meets error:", e);
            setMeets([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <IconButton 
                    icon="arrow-left" 
                    size={24} 
                    onPress={() => router.back()}
                    iconColor="#0F172A"
                />
                <Text style={styles.headerTitle}>Uchrashuvlar</Text>
                <View style={{ width: 40 }} />
            </View>

            <FlatList
                data={meets}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={meets.length === 0 ? styles.emptyList : styles.list}
                onRefresh={loadMeets}
                refreshing={refreshing}
                renderItem={({ item }) => (
                    <Card style={styles.meetCard}>
                        <Card.Content>
                            <View style={styles.meetHeader}>
                                <View style={styles.dateBox}>
                                    <Text style={styles.dateDay}>
                                        {new Date(item.date_at).getDate()}
                                    </Text>
                                    <Text style={styles.dateMonth}>
                                        {new Date(item.date_at).toLocaleDateString('uz-UZ', { month: 'short' })}
                                    </Text>
                                </View>

                                <View style={styles.meetInfo}>
                                    <Text style={styles.meetTitle} numberOfLines={1}>
                                        {item.title}
                                    </Text>
                                    <View style={styles.timeInfo}>
                                        <IconButton 
                                            icon="clock-outline" 
                                            size={16} 
                                            iconColor="#64748B" 
                                            style={styles.iconBtn}
                                        />
                                        <Text style={styles.timeText}>
                                            {formatTime(item.date_at)}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {item.description && (
                                <Text style={styles.meetDescription} numberOfLines={2}>
                                    {item.description}
                                </Text>
                            )}
                        </Card.Content>
                    </Card>
                )}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <IconButton 
                            icon="calendar-blank" 
                            size={80} 
                            iconColor="#CBD5E1"
                        />
                        <Text style={styles.emptyTitle}>Uchrashuvlar yo'q</Text>
                        <Text style={styles.emptyText}>
                            Hozircha rejadagi uchrashuvlar mavjud emas
                        </Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 8,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0F172A",
    },
    list: {
        padding: 16,
        paddingBottom: 32,
    },
    emptyList: {
        flexGrow: 1,
        justifyContent: "center",
    },
    emptyContainer: {
        alignItems: "center",
        paddingVertical: 60,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "600",
        color: "#0F172A",
        marginTop: 16,
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 14,
        color: "#64748B",
        textAlign: "center",
        paddingHorizontal: 40,
    },
    meetCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        marginBottom: 12,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
    },
    meetHeader: {
        flexDirection: "row",
        marginBottom: 12,
    },
    dateBox: {
        width: 60,
        height: 60,
        backgroundColor: "#EEF2FF",
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    dateDay: {
        fontSize: 22,
        fontWeight: "700",
        color: "#2563EB",
    },
    dateMonth: {
        fontSize: 11,
        fontWeight: "600",
        color: "#4F46E5",
        textTransform: "uppercase",
    },
    meetInfo: {
        flex: 1,
        justifyContent: "center",
    },
    meetTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 8,
    },
    timeInfo: {
        flexDirection: "row",
        alignItems: "center",
    },
    timeText: {
        fontSize: 13,
        color: "#64748B",
        fontWeight: "500",
        marginLeft: -4,
    },
    meetDescription: {
        fontSize: 13,
        color: "#475569",
        lineHeight: 20,
        marginTop: 8,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: "#F1F5F9",
    },
    iconBtn: {
        margin: 0,
        padding: 0,
    },
});