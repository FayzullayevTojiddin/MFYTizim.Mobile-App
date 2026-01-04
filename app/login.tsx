import { login } from "@/api/auth";
import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    View
} from "react-native";
import { Button, IconButton, Snackbar, Text, TextInput } from "react-native-paper";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [secure, setSecure] = useState(true);
    const [formError, setFormError] = useState("");

    const [snackbarVisible, setSnackbarVisible] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState("");

    const router = useRouter();

    const isValidEmail = (value: string) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    const showToast = (message: string) => {
        setSnackbarMessage(message);
        setSnackbarVisible(true);
    };

    const onLogin = async () => {
        if (loading) return;

        if (!email || !password) {
            setFormError("Email va parolni kiriting");
            return;
        }

        if (!isValidEmail(email)) {
            setFormError("Email formati noto'g'ri");
            return;
        }

        try {
            setLoading(true);
            setFormError("");
            
            await login(email, password);
            
            showToast("✓ Tizimga muvaffaqiyatli kirdingiz");
            
            setTimeout(() => {
                router.replace("/(tabs)");
            }, 800);
        } catch (error: any) {
            console.error("Login error:", error);
            const errorMessage = error?.message || "Email yoki parol noto'g'ri";
            setFormError(errorMessage);
            
            if (errorMessage.includes("role") || errorMessage.includes("huquq")) {
                showToast("Kirish rad etildi: " + errorMessage);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.wrapper}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        >
            <Stack.Screen options={{ headerShown: false }} />
            
            <ScrollView 
                contentContainerStyle={styles.container}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                bounces={false}
            >
                <View style={styles.logoSection}>
                    <View style={styles.logoCircle}>
                        <IconButton
                            icon="shield-account"
                            size={56}
                            iconColor="#2563EB"
                            style={styles.logoIcon}
                        />
                    </View>
                    <Text style={styles.title}>Xush kelibsiz</Text>
                    <Text style={styles.subtitle}>
                        Uzun tuman hokimligi axborot tizimi
                    </Text>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                    {formError ? (
                        <View style={styles.errorBox}>
                            <IconButton 
                                icon="alert-circle" 
                                size={18} 
                                iconColor="#DC2626"
                                style={styles.errorIcon}
                            />
                            <Text style={styles.errorText}>{formError}</Text>
                        </View>
                    ) : null}

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Email manzil</Text>
                        <TextInput
                            mode="outlined"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={(text) => {
                                setEmail(text);
                                setFormError("");
                            }}
                            placeholder="example@mail.com"
                            style={styles.input}
                            activeOutlineColor="#2563EB"
                            outlineColor="#E2E8F0"
                            textColor="#0F172A"
                            disabled={loading}
                            left={
                                <TextInput.Icon 
                                    icon="email-outline" 
                                    color="#64748B"
                                />
                            }
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.inputLabel}>Parol</Text>
                        <TextInput
                            mode="outlined"
                            secureTextEntry={secure}
                            value={password}
                            onChangeText={(text) => {
                                setPassword(text);
                                setFormError("");
                            }}
                            placeholder="••••••••"
                            style={styles.input}
                            activeOutlineColor="#2563EB"
                            outlineColor="#E2E8F0"
                            textColor="#0F172A"
                            disabled={loading}
                            returnKeyType="done"
                            onSubmitEditing={onLogin}
                            left={
                                <TextInput.Icon 
                                    icon="lock-outline" 
                                    color="#64748B"
                                />
                            }
                            right={
                                <TextInput.Icon
                                    icon={secure ? "eye-off-outline" : "eye-outline"}
                                    onPress={() => setSecure(!secure)}
                                    disabled={loading}
                                    color="#64748B"
                                />
                            }
                        />
                    </View>

                    <Button
                        mode="contained"
                        onPress={onLogin}
                        loading={loading}
                        disabled={loading}
                        style={styles.button}
                        contentStyle={styles.buttonContent}
                        labelStyle={styles.buttonLabel}
                    >
                        {loading ? "Tekshirilmoqda..." : "Kirish"}
                    </Button>
                </View>
            </ScrollView>

            <Snackbar
                visible={snackbarVisible}
                onDismiss={() => setSnackbarVisible(false)}
                duration={2000}
                style={styles.snackbar}
                action={{
                    label: '✕',
                    labelStyle: styles.snackbarActionLabel,
                    onPress: () => setSnackbarVisible(false),
                }}
            >
                <Text style={styles.snackbarText}>{snackbarMessage}</Text>
            </Snackbar>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    container: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 24,
    },
    logoSection: {
        alignItems: "center",
        marginBottom: 32,
        paddingTop: 20,
    },
    logoCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#EEF2FF",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
        shadowColor: "#2563EB",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },
    logoIcon: {
        margin: 0,
    },
    title: {
        fontSize: 28,
        fontWeight: "700",
        color: "#0F172A",
        marginBottom: 6,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: "#64748B",
        textAlign: "center",
        fontWeight: "500",
        paddingHorizontal: 20,
    },
    formSection: {
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
        elevation: 4,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: "600",
        color: "#0F172A",
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        backgroundColor: "#F8FAFC",
        fontSize: 15,
    },
    errorBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEF2F2",
        borderColor: "#FEE2E2",
        borderWidth: 1,
        paddingVertical: 12,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 20,
    },
    errorIcon: {
        margin: 0,
        marginRight: 4,
    },
    errorText: {
        flex: 1,
        color: "#DC2626",
        fontSize: 13,
        fontWeight: "500",
    },
    button: {
        marginTop: 8,
        borderRadius: 12,
        backgroundColor: "#2563EB",
        elevation: 2,
    },
    buttonContent: {
        height: 54,
    },
    buttonLabel: {
        fontSize: 16,
        fontWeight: "600",
        letterSpacing: 0.2,
    },
    snackbar: {
        position: "absolute",
        bottom: 20,
        left: 16,
        right: 16,
        borderRadius: 12,
        backgroundColor: "#10B981",
        elevation: 6,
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