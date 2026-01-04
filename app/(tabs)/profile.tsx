import { getUser, logout } from "@/api/auth";
import { getProfileStats, ProfileStats } from "@/api/profile";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Avatar, Button, IconButton, Modal, Portal, Snackbar } from "react-native-paper";

export default function Profile() {
    const router = useRouter();
    const [avatar, setAvatar] = useState<string | null>(null);
    const [stats, setStats] = useState<ProfileStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [userName, setUserName] = useState("Foydalanuvchi");
    
    const [snackbarVisible, setSnackbarVisible] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarType, setSnackbarType] = useState<"success" | "error">("success");

    useEffect(() => {
        const init = async () => {
            await loadProfile();
            await loadUserData();
        };

        init();
    }, []);


    const loadUserData = async () => {
        try {
            const user = await getUser();
            if (user?.name) {
                setUserName(user.name);
                setAvatar(user.image || null);
            }
        } catch (e) {
            //
        }
    };

    const showToast = (message: string, type: "success" | "error" = "success") => {
        setSnackbarMessage(message);
        setSnackbarType(type);
        setSnackbarVisible(true);
    };

    const loadProfile = async () => {
        try {
            setLoading(true);
            const data = await getProfileStats();
            setStats(data);
        } catch (e) {
            console.error("Profile error:", e);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        await logout();
        router.replace("/login");
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2563EB" />
            </View>
        );
    }

    return (
        <View style={styles.wrapper}>
            <ScrollView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Profil</Text>
                </View>

                <View style={styles.avatarSection}>
                    <View style={styles.avatarWrapper}>
                        {avatar ? (
                            <Avatar.Image size={120} source={{ uri: avatar }} />
                        ) : (
                            <Avatar.Icon size={120} icon="account" style={styles.avatarIcon} />
                        )}
                    </View>

                    <Text style={styles.userName}>{userName}</Text>
                </View>

                <View style={styles.statsWrapper}>
                    <View style={[styles.statCard, styles.newCard]}>
                        <Text style={[styles.statNumber, styles.newText]}>
                            {stats?.new || 0}
                        </Text>
                        <Text style={styles.statLabel}>Yangi</Text>
                    </View>

                    <View style={[styles.statCard, styles.applyCard]}>
                        <Text style={[styles.statNumber, styles.applyText]}>
                            {stats?.apply || 0}
                        </Text>
                        <Text style={styles.statLabel}>Tasdiqlangan</Text>
                    </View>

                    <View style={[styles.statCard, styles.cancelledCard]}>
                        <Text style={[styles.statNumber, styles.cancelledText]}>
                            {stats?.cancelled || 0}
                        </Text>
                        <Text style={styles.statLabel}>Bekor qilingan</Text>
                    </View>
                </View>

                <View style={styles.menuSection}>
                    <Text style={styles.sectionTitle}>Sozlamalar</Text>

                    <TouchableOpacity 
                        style={styles.menuItem}
                        onPress={() => router.push("/edit-profile")}
                    >
                        <View style={styles.menuItemLeft}>
                            <IconButton icon="account-edit" size={22} iconColor="#2563EB" style={styles.iconBtn} />
                            <Text style={styles.menuItemText}>Profilni tahrirlash</Text>
                        </View>
                        <IconButton icon="chevron-right" size={20} iconColor="#94A3B8" style={styles.iconBtn} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={styles.menuItem}
                        onPress={() => router.push("/meetings")}
                    >
                        <View style={styles.menuItemLeft}>
                            <IconButton icon="calendar-clock" size={22} iconColor="#2563EB" style={styles.iconBtn} />
                            <Text style={styles.menuItemText}>Uchrashuvlar</Text>
                        </View>
                        <IconButton icon="chevron-right" size={20} iconColor="#94A3B8" style={styles.iconBtn} />
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={[styles.menuItem, styles.logoutItem]}
                        onPress={() => setShowLogoutModal(true)}
                    >
                        <View style={styles.menuItemLeft}>
                            <IconButton icon="logout" size={22} iconColor="#EF4444" style={styles.iconBtn} />
                            <Text style={[styles.menuItemText, styles.logoutText]}>Chiqish</Text>
                        </View>
                        <IconButton icon="chevron-right" size={20} iconColor="#94A3B8" style={styles.iconBtn} />
                    </TouchableOpacity>
                </View>

                <Portal>
                    <Modal
                        visible={showLogoutModal}
                        onDismiss={() => setShowLogoutModal(false)}
                        contentContainerStyle={styles.logoutModal}
                    >
                        <View style={styles.logoutIconWrapper}>
                            <IconButton 
                                icon="logout" 
                                size={48} 
                                iconColor="#EF4444"
                                style={styles.iconBtn}
                            />
                        </View>

                        <Text style={styles.logoutTitle}>Chiqish</Text>
                        <Text style={styles.logoutMessage}>
                            Rostdan ham tizimdan chiqmoqchimisiz?
                        </Text>

                        <View style={styles.logoutButtons}>
                            <Button
                                mode="outlined"
                                onPress={() => setShowLogoutModal(false)}
                                style={styles.cancelButton}
                                labelStyle={styles.cancelButtonText}
                                contentStyle={styles.buttonContent}
                            >
                                Yo'q
                            </Button>

                            <Button
                                mode="contained"
                                onPress={() => {
                                    setShowLogoutModal(false);
                                    handleLogout();
                                }}
                                style={styles.confirmButton}
                                labelStyle={styles.confirmButtonText}
                                contentStyle={styles.buttonContent}
                            >
                                Ha, chiqish
                            </Button>
                        </View>
                    </Modal>
                </Portal>
            </ScrollView>

            <Snackbar
                visible={snackbarVisible}
                onDismiss={() => setSnackbarVisible(false)}
                duration={3000}
                style={[
                    styles.snackbar,
                    snackbarType === "success" ? styles.snackbarSuccess : styles.snackbarError
                ]}
                action={{
                    label: '✕',
                    labelStyle: styles.snackbarActionLabel,
                    onPress: () => setSnackbarVisible(false),
                }}
            >
                <Text style={styles.snackbarText}>{snackbarMessage}</Text>
            </Snackbar>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F8FAFC",
    },
    header: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: "#E2E8F0",
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: "700",
        color: "#0F172A",
    },
    avatarSection: {
        alignItems: "center",
        paddingVertical: 32,
        backgroundColor: "#FFFFFF",
        marginBottom: 16,
    },
    avatarWrapper: {
        width: 120,
        height: 120,
        position: "relative",
    },
    avatarIcon: {
        backgroundColor: "#E2E8F0",
    },
    userName: {
        marginTop: 16,
        fontSize: 20,
        fontWeight: "700",
        color: "#0F172A",
    },
    statsWrapper: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    statCard: {
        width: "31%",
        borderRadius: 16,
        paddingVertical: 20,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    statNumber: {
        fontSize: 28,
        fontWeight: "700",
    },
    statLabel: {
        marginTop: 8,
        fontSize: 12,
        color: "#64748B",
        fontWeight: "500",
    },
    newCard: {
        backgroundColor: "#DBEAFE",
    },
    newText: {
        color: "#1E40AF",
    },
    applyCard: {
        backgroundColor: "#D1FAE5",
    },
    applyText: {
        color: "#065F46",
    },
    cancelledCard: {
        backgroundColor: "#FEE2E2",
    },
    cancelledText: {
        color: "#991B1B",
    },
    menuSection: {
        backgroundColor: "#FFFFFF",
        paddingVertical: 16,
        paddingHorizontal: 16,
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 100,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 12,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#F1F5F9",
    },
    menuItemLeft: {
        flexDirection: "row",
        alignItems: "center",
    },
    menuItemText: {
        fontSize: 15,
        fontWeight: "500",
        color: "#0F172A",
        marginLeft: 8,
    },
    logoutItem: {
        borderBottomWidth: 0,
    },
    logoutText: {
        color: "#EF4444",
    },
    iconBtn: {
        margin: 0,
        padding: 0,
    },
    logoutModal: {
        backgroundColor: "#FFFFFF",
        marginHorizontal: 32,
        borderRadius: 24,
        padding: 32,
        alignItems: "center",
    },
    logoutIconWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "#FEE2E2",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },
    logoutTitle: {
        fontSize: 24,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 12,
    },
    logoutMessage: {
        fontSize: 15,
        color: "#64748B",
        textAlign: "center",
        marginBottom: 32,
        lineHeight: 22,
    },
    logoutButtons: {
        flexDirection: "row",
        width: "100%",
    },
    cancelButton: {
        flex: 1,
        borderRadius: 12,
        borderColor: "#E2E8F0",
        borderWidth: 2,
        marginRight: 6,
    },
    cancelButtonText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#64748B",
    },
    confirmButton: {
        flex: 1,
        borderRadius: 12,
        backgroundColor: "#EF4444",
        marginLeft: 6,
    },
    confirmButtonText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#FFFFFF",
    },
    buttonContent: {
        paddingVertical: 8,
    },
    snackbar: {
        position: "absolute",
        bottom: 80,
        left: 16,
        right: 16,
        borderRadius: 12,
        elevation: 6,
    },
    snackbarSuccess: {
        backgroundColor: "#10B981",
    },
    snackbarError: {
        backgroundColor: "#EF4444",
    },
    snackbarText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#FFFFFF",
    },
    snackbarActionLabel: {
        fontSize: 18,
        fontWeight: "700",
        color: "#FFFFFF",
    },
});