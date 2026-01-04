import { updateProfile } from "@/api/profile";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, IconButton, Snackbar, TextInput } from "react-native-paper";

export default function EditProfile() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [snackbarVisible, setSnackbarVisible] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");
    const [snackbarType, setSnackbarType] = useState<"success" | "error">("success");

    const showToast = (message: string, type: "success" | "error" = "success") => {
        setSnackbarMessage(message);
        setSnackbarType(type);
        setSnackbarVisible(true);
    };

    const handleUpdate = async () => {
        if (!email && !password) {
            showToast("Kamida bitta maydonni to'ldiring", "error");
            return;
        }

        if (email && !email.includes("@")) {
            showToast("Email noto'g'ri formatda", "error");
            return;
        }

        if (password) {
            if (password.length < 6) {
                showToast("Parol kamida 6 ta belgidan iborat bo'lishi kerak", "error");
                return;
            }
            if (password !== confirmPassword) {
                showToast("Parollar bir xil emas", "error");
                return;
            }
        }

        setLoading(true);
        try {
            const formData = new FormData();
            
            if (email) {
                formData.append('email', email);
            }
            
            if (password) {
                formData.append('password', password);
            }

            await updateProfile(formData);
            
            showToast("✓ Profil muvaffaqiyatli yangilandi", "success");
            
            setTimeout(() => {
                router.back();
            }, 1500);
        } catch (e: any) {
            showToast(e.message || "Yangilashda xatolik", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.wrapper}>
            <View style={styles.header}>
                <IconButton 
                    icon="arrow-left" 
                    size={24} 
                    onPress={() => router.back()}
                    iconColor="#0F172A"
                />
                <Text style={styles.headerTitle}>Profilni tahrirlash</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Email o'zgartirish</Text>
                    
                    <TextInput
                        mode="outlined"
                        label="Yangi email"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="example@mail.com"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.input}
                        outlineColor="#E2E8F0"
                        activeOutlineColor="#2563EB"
                        textColor="#0F172A"
                        left={<TextInput.Icon icon="email-outline" />}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Parol o'zgartirish</Text>
                    
                    <TextInput
                        mode="outlined"
                        label="Yangi parol"
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Kamida 6 ta belgi"
                        secureTextEntry={!showPassword}
                        style={styles.input}
                        outlineColor="#E2E8F0"
                        activeOutlineColor="#2563EB"
                        textColor="#0F172A"
                        left={<TextInput.Icon icon="lock-outline" />}
                        right={
                            <TextInput.Icon 
                                icon={showPassword ? "eye-off" : "eye"} 
                                onPress={() => setShowPassword(!showPassword)}
                            />
                        }
                    />

                    <TextInput
                        mode="outlined"
                        label="Parolni tasdiqlang"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        placeholder="Parolni qayta kiriting"
                        secureTextEntry={!showConfirmPassword}
                        style={styles.input}
                        outlineColor="#E2E8F0"
                        activeOutlineColor="#2563EB"
                        textColor="#0F172A"
                        left={<TextInput.Icon icon="lock-check-outline" />}
                        right={
                            <TextInput.Icon 
                                icon={showConfirmPassword ? "eye-off" : "eye"} 
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                            />
                        }
                    />
                </View>

                <View style={styles.infoBox}>
                    <IconButton icon="information" size={16} iconColor="#2563EB" style={styles.iconBtn} />
                    <Text style={styles.infoText}>
                        Agar faqat emailni yoki faqat parolni o'zgartirmoqchi bo'lsangiz, 
                        faqat kerakli maydonlarni to'ldiring
                    </Text>
                </View>

                <Button
                    mode="contained"
                    onPress={handleUpdate}
                    loading={loading}
                    disabled={loading}
                    style={styles.updateButton}
                    labelStyle={styles.updateButtonText}
                >
                    {loading ? "Yuklanmoqda..." : "Saqlash"}
                </Button>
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
    content: {
        flex: 1,
        padding: 20,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 16,
    },
    input: {
        backgroundColor: "#FFFFFF",
        marginBottom: 16,
    },
    infoBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF6FF",
        borderRadius: 12,
        padding: 12,
        marginBottom: 24,
    },
    infoText: {
        flex: 1,
        fontSize: 12,
        color: "#1E40AF",
        lineHeight: 18,
    },
    iconBtn: {
        margin: 0,
        padding: 0,
    },
    updateButton: {
        borderRadius: 12,
        paddingVertical: 6,
        backgroundColor: "#2563EB",
        marginBottom: 100,
    },
    updateButtonText: {
        fontSize: 16,
        fontWeight: "600",
    },
    snackbar: {
        position: "absolute",
        bottom: 20,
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