import { getUser } from "@/api/auth";
import {
  createTask,
  getTaskCategories,
  getTasks,
  Task,
  TaskCategory,
} from "@/api/tasks";
import * as DocumentPicker from "expo-document-picker";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import * as React from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import {
  Button,
  Chip,
  FAB,
  IconButton,
  Modal,
  Portal,
  Text,
  TextInput
} from "react-native-paper";

const { height, width } = Dimensions.get("window");

export default function HomeScreen() {
  const [categories, setCategories] = React.useState<TaskCategory[]>([]);
  const [taskCategoryId, setTaskCategoryId] = React.useState<number | null>(null);
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [visible, setVisible] = React.useState(false);
  const [menuVisible, setMenuVisible] = React.useState(false);
  const [text, setText] = React.useState("");
  const [file, setFile] = React.useState<any>(null);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [refreshing, setRefreshing] = React.useState(false);

  const shakeAnim = React.useRef(new Animated.Value(0)).current;
  const fadeAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    loadCategories();
    loadTasks();
    
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await getTaskCategories();
      setCategories(data || []);
    } catch (e) {
      console.error("Category error:", e);
      setCategories([]);
      showError("Kategoriya yuklanmadi");
    }
  };

  const loadTasks = async () => {
    try {
      setRefreshing(true);
      const tasksData = await getTasks();
      setTasks(tasksData || []);
    } catch (e) {
      setTasks([]);
      showError("Vazifalar yuklanmadi");
    } finally {
      setRefreshing(false);
    }
  };

  const getLocation = async () => {
    try {
      console.log("Yangi joylashuv so'ralyapti...");

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        throw new Error("Joylashuvga ruxsat berilmadi");
      }

      const providerStatus = await Location.getProviderStatusAsync();
      if (!providerStatus.locationServicesEnabled) {
        throw new Error("GPS o'chirilgan. Iltimos sozlamalardan yoqing");
      }

      console.log("GPS'dan hozirgi joylashuv olinmoqda...");
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        maximumAge: 0,
        timeout: 30000,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      console.log("✅ Yangi joylashuv olindi:", coords);
      return coords;

    } catch (error: any) {
      console.error("❌ Location xatosi:", error);
      throw error;
    }
  };

  const pickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'text/plain'],
        copyToCacheDirectory: true,
      });

      if (!res.canceled && res.assets && res.assets[0]) {
        setFile(res.assets[0]);
        setError("");
      }
    } catch (e) {
      showError("Fayl tanlashda xatolik");
    }
  };

  const showError = (msg: string) => {
    setError(msg);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();

    setTimeout(() => setError(""), 3000);
  };

  const submit = async () => {
    if (!taskCategoryId) return showError("Vazifa turini tanlang");
    if (!text.trim()) return showError("Murojaat matnini kiriting");

    setLoading(true);
    try {
      console.log("1️⃣ User ma'lumotlari olinmoqda...");
      const user = await getUser();
      if (!user?.neighborood_id) {
        throw new Error("Foydalanuvchi mahallasi topilmadi");
      }

      console.log("2️⃣ Hozirgi joylashuv aniqlanmoqda...");
      showError("Joylashuvingiz aniqlanmoqda...");
      
      const location = await getLocation();
      if (!location || !location.latitude || !location.longitude) {
        throw new Error("Joylashuv aniqlanmadi");
      }

      console.log("3️⃣ Ma'lumotlar tayyorlanmoqda...");
      setError("");
      
      const formData = new FormData();
      formData.append('task_category_id', taskCategoryId.toString());
      formData.append('neighborood_id', user.neighborood_id.toString());
      formData.append('description', text.trim());
      formData.append('latitude', location.latitude.toString());
      formData.append('longitude', location.longitude.toString());

      if (file) {
        const fileData: any = {
          uri: file.uri,
          type: file.mimeType || 'application/octet-stream',
          name: file.name || 'file',
        };
        formData.append('file', fileData);
      }

      console.log("4️⃣ Serverga yuborilmoqda...");
      const createdTask = await createTask(formData);
      console.log("✅ Task muvaffaqiyatli yaratildi:", createdTask);

      setTasks(prev => [createdTask, ...prev]);
      setText("");
      setTaskCategoryId(null);
      setFile(null);
      setVisible(false);
      setError("");

    } catch (e: any) {
      console.error("❌ Submit xatosi:", e);
      
      let errorMessage = "Saqlashda xatolik yuz berdi";
      
      if (e.message?.includes("GPS")) {
        errorMessage = "GPS o'chirilgan. Iltimos sozlamalardan yoqing";
      } else if (e.message?.includes("ruxsat")) {
        errorMessage = "Joylashuvga ruxsat berilmadi. Ilovaga ruxsat bering";
      } else if (e.message?.includes("Joylashuv")) {
        errorMessage = "Joylashuvingizni aniqlab bo'lmadi. Iltimos qaytadan urinib ko'ring";
      } else if (e.message?.includes("timeout")) {
        errorMessage = "Joylashuv aniqlanmadi. GPS signali yo'qmi?";
      } else if (e.message) {
        errorMessage = e.message;
      }
      
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setText("");
    setTaskCategoryId(null);
    setFile(null);
    setError("");
    setVisible(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'apply': return '#10B981';
      case 'new': return '#F59E0B';
      case 'cancelled': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'new': return 'Yangi';
      case 'apply': return 'Tasdiqlangan';
      case 'cancelled': return 'Bekor qilingan';
      default: return status;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Vazifalar</Text>
        <Text style={styles.headerSubtitle}>Bugungi kunlik vazifalar</Text>
      </View>

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <FlatList
          data={tasks}
          keyExtractor={(item, index) => item?.id?.toString() || `task-${index}`}
          contentContainerStyle={tasks.length === 0 ? styles.emptyList : styles.listContent}
          onRefresh={loadTasks}
          refreshing={refreshing}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.taskCard} activeOpacity={0.7}>
              <View style={styles.taskHeader}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item?.status || 'new') + '20' }]}>
                  <View style={[styles.statusDot, { backgroundColor: getStatusColor(item?.status || 'new') }]} />
                  <Text style={[styles.statusText, { color: getStatusColor(item?.status || 'new') }]}>
                    {getStatusText(item?.status || 'new')}
                  </Text>
                </View>
                
                {item?.category && (
                  <Chip 
                    mode="flat" 
                    style={styles.categoryChip}
                    textStyle={styles.categoryChipText}
                  >
                    {item.category.name}
                  </Chip>
                )}
              </View>

              <Text style={styles.taskDescription} numberOfLines={3}>
                {item?.description || ''}
              </Text>

              <View style={styles.taskFooter}>
                <View style={styles.footerLeft}>
                  {item?.file && (
                    <View style={styles.fileIndicator}>
                      <IconButton icon="paperclip" size={16} iconColor="#2563EB" style={styles.iconBtn} />
                      <Text style={styles.fileText}>Fayl biriktirilgan</Text>
                    </View>
                  )}
                </View>
                
                {(item?.latitude && item?.longitude) && (
                  <View style={styles.locationBadge}>
                    <IconButton icon="map-marker" size={14} iconColor="#EF4444" style={styles.iconBtn} />
                    <Text style={styles.locationText}>
                      {parseFloat(item.latitude).toFixed(4)}, {parseFloat(item.longitude).toFixed(4)}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}

          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <LottieView
                source={require("@/assets/animation/Empty.json")}
                autoPlay
                loop
                style={styles.lottie}
              />
              <Text style={styles.emptyTitle}>Murojaatlar mavjud emas</Text>
              <Text style={styles.emptyText}>
                Yangi murojaat qo'shish uchun pastdagi tugmani bosing
              </Text>
            </View>
          }
        />
      </Animated.View>

      <FAB 
        icon="plus" 
        style={styles.fab} 
        onPress={() => setVisible(true)}
        color="#FFFFFF"
      />

      <Portal>
        <Modal 
          visible={visible} 
          onDismiss={resetForm} 
          contentContainerStyle={styles.modal}
        >
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Yangi vazifa</Text>
              <IconButton 
                icon="close" 
                size={24} 
                onPress={resetForm}
                iconColor="#64748B"
              />
            </View>

            <Text style={styles.label}>Vazifa turi *</Text>
            <TouchableOpacity
              style={styles.selectBox}
              onPress={() => setMenuVisible(true)}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.selectText,
                !taskCategoryId && styles.selectPlaceholder
              ]}>
                {taskCategoryId 
                  ? categories.find(c => c.id === taskCategoryId)?.title 
                  : "Vazifa turini tanlang"
                }
              </Text>
              <IconButton 
                icon="chevron-down" 
                size={18} 
                iconColor="#64748B"
                style={styles.iconBtn}
              />
            </TouchableOpacity>

            <Portal>
              <Modal
                visible={menuVisible}
                onDismiss={() => setMenuVisible(false)}
                contentContainerStyle={styles.categoryModal}
              >
                <View style={styles.categoryModalHeader}>
                  <Text style={styles.categoryModalTitle}>Vazifa turini tanlang</Text>
                  <IconButton
                    icon="close"
                    size={18}
                    onPress={() => setMenuVisible(false)}
                    iconColor="#64748B"
                  />
                </View>
                
                <ScrollView style={styles.categoryList}>
                  {categories && categories.length > 0 ? (
                    categories.map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.categoryItem,
                          taskCategoryId === cat.id && styles.categoryItemSelected
                        ]}
                        onPress={() => {
                          setTaskCategoryId(cat.id);
                          setMenuVisible(false);
                          setError("");
                        }}
                        activeOpacity={0.7}
                      >
                        <Text style={[
                          styles.categoryItemText,
                          taskCategoryId === cat.id && styles.categoryItemTextSelected
                        ]}>
                          {cat.title}
                        </Text>
                        {taskCategoryId === cat.id && (
                          <IconButton
                            icon="check"
                            size={18}
                            iconColor="#2563EB"
                            style={styles.iconBtn}
                          />
                        )}
                      </TouchableOpacity>
                    ))
                  ) : (
                    <Text style={styles.noCategoriesText}>Kategoriyalar yuklanmoqda...</Text>
                  )}
                </ScrollView>
              </Modal>
            </Portal>

            <Text style={styles.label}>Vazifa matni *</Text>
            <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
              <TextInput
                mode="outlined"
                multiline
                numberOfLines={8}
                value={text}
                onChangeText={(val) => {
                  setText(val);
                  setError("");
                }}
                placeholder="Vazifa mazmunini batafsil yozing..."
                style={styles.textArea}
                outlineColor="#E2E8F0"
                activeOutlineColor="#2563EB"
                textColor="#0F172A"
              />
            </Animated.View>

            <TouchableOpacity 
              style={styles.fileButton} 
              onPress={pickFile}
              activeOpacity={0.7}
            >
              <IconButton icon="paperclip" size={18} iconColor="#64748B" style={styles.iconBtn} />
              <Text style={styles.fileButtonText}>
                {file ? file.name : "Fayl biriktirish"}
              </Text>
            </TouchableOpacity>

            {file && (
              <View style={styles.filePreview}>
                <IconButton icon="file-document" size={16} iconColor="#2563EB" style={styles.iconBtn} />
                <Text style={styles.filePreviewText} numberOfLines={1}>
                  {file.name}
                </Text>
                <IconButton 
                  icon="close-circle" 
                  size={16} 
                  iconColor="#EF4444"
                  onPress={() => setFile(null)}
                  style={styles.iconBtn}
                />
              </View>
            )}

            {error ? (
              <Animated.View style={[styles.errorContainer, { transform: [{ translateX: shakeAnim }] }]}>
                <IconButton icon="alert-circle" size={18} iconColor="#EF4444" style={styles.iconBtn} />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            ) : null}

            <Button 
              mode="contained" 
              onPress={submit}
              loading={loading}
              disabled={loading}
              style={styles.submitButton}
              labelStyle={styles.submitButtonText}
            >
              {loading ? "Yuborilmoqda..." : "Yuborish"}
            </Button>

            <View style={styles.infoBox}>
              <IconButton icon="map-marker-check" size={16} iconColor="#2563EB" style={styles.iconBtn} />
              <Text style={styles.infoText}>
                Yuborish tugmasini bosganda hozirgi joylashuvingiz aniqlanadi
              </Text>
            </View>
          </ScrollView>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#64748B",
  },
  content: {
    flex: 1,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  lottie: {
    width: width * 0.6,
    height: height * 0.25,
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
  taskCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: "#2563EB",
  },
  taskHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  categoryChip: {
    backgroundColor: "#EEF2FF",
    height: 22,
  },
  categoryChipText: {
    fontSize: 9,
    color: "#4F46E5",
    fontWeight: "500",
  },
  taskDescription: {
    fontSize: 15,
    color: "#334155",
    lineHeight: 22,
    marginBottom: 12,
  },
  taskFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  footerLeft: {
    flex: 1,
  },
  fileIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  fileText: {
    fontSize: 12,
    color: "#2563EB",
    fontWeight: "500",
  },
  locationBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  locationText: {
    fontSize: 10,
    color: "#991B1B",
    fontWeight: "500",
  },
  iconBtn: {
    margin: 0,
    padding: 0,
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    backgroundColor: "#2563EB",
    borderRadius: 16,
  },
  modal: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 24,
    maxHeight: height * 0.85,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0F172A",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 6,
    marginTop: 4,
  },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 20,
  },
  selectText: {
    flex: 1,
    fontSize: 13,
    color: "#0F172A",
  },
  selectPlaceholder: {
    color: "#94A3B8",
  },
  categoryModal: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    borderRadius: 20,
    maxHeight: height * 0.6,
    overflow: "hidden",
  },
  categoryModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  categoryModalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0F172A",
  },
  categoryList: {
    padding: 12,
  },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  categoryItemSelected: {
    backgroundColor: "#EEF2FF",
    borderColor: "#2563EB",
  },
  categoryItemText: {
    flex: 1,
    fontSize: 14,
    color: "#475569",
    fontWeight: "500",
  },
  categoryItemTextSelected: {
    color: "#2563EB",
    fontWeight: "600",
  },
  noCategoriesText: {
    fontSize: 13,
    color: "#64748B",
    paddingVertical: 12,
    textAlign: "center",
  },
  textArea: {
    backgroundColor: "#F8FAFC",
    marginBottom: 16,
    fontSize: 15,
    minHeight: 140,
  },
  fileButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  fileButtonText: {
    fontSize: 13,
    color: "#64748B",
    flex: 1,
  },
  filePreview: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    borderRadius: 10,
    padding: 8,
    marginBottom: 12,
  },
  filePreviewText: {
    flex: 1,
    fontSize: 12,
    color: "#1E40AF",
    fontWeight: "500",
  },
  errorContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: "#DC2626",
    fontWeight: "500",
  },
  submitButton: {
    borderRadius: 12,
    paddingVertical: 6,
    backgroundColor: "#2563EB",
    marginTop: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: "#1E40AF",
  },
});