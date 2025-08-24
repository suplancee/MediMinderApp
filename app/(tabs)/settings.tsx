import Ionicons from "@expo/vector-icons/Ionicons";
import { BarCodeScanner } from "expo-barcode-scanner";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Dimensions,
  Modal,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";

export default function Settings() {
  const router = useRouter();
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [qrValue, setQrValue] = useState<string | null>(null);

  const [scannerVisible, setScannerVisible] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scannedData, setScannedData] = useState<string | null>(null);

  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);
  const screenWidth = Dimensions.get("window").width;

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === "granted");
    })();
  }, []);

  const handleShowQR = (type: "me" | "care") => {
    if (type === "me") {
      setQrValue("mediminder-user-12345");
    } else {
      setQrModalVisible(false);
      setScannerVisible(true); // open scanner directly
    }
  };

  const handleScan = ({ data }: { data: string }) => {
    setScannedData(data);
    setScannerVisible(false);
  };

  const renderButton = (content: React.ReactNode, onPress: () => void, narrow = false) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.modalButton,
        styles.dimButton,
        pressed && { opacity: 0.7, transform: [{ scale: 0.97 }] },
        narrow && { width: "50%" },
      ]}
    >
      {content}
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={["#ff9a9e", "#a18cd1", "#4facfe"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBackground}
      />

      <View style={styles.container}>
        <Text style={styles.header}>Settings</Text>

        {/* Notifications Toggle */}
        <View
          style={[
            styles.button,
            { justifyContent: "space-between", paddingHorizontal: 20 },
          ]}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Ionicons name="notifications-outline" size={24} color="#fff" />
            <Text style={[styles.buttonText, { marginLeft: 12 }]}>
              Notifications
            </Text>
          </View>
          <Switch
            value={isNotificationsEnabled}
            onValueChange={setIsNotificationsEnabled}
            trackColor={{ false: "#767577", true: "#4facfe" }}
            thumbColor={isNotificationsEnabled ? "#fff" : "#f4f3f4"}
          />
        </View>

        {/* QR Code Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => setQrModalVisible(true)}
        >
          <Ionicons name="qr-code-outline" size={24} color="#fff" />
          <Text style={styles.buttonText}>QR Code</Text>
        </TouchableOpacity>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("/user-selection")}
        >
          <Ionicons name="log-out-outline" size={24} color="#fff" />
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>

        {/* QR Modal */}
        <Modal
          transparent
          visible={qrModalVisible}
          animationType="slide"
          onRequestClose={() => {
            setQrValue(null);
            setQrModalVisible(false);
          }}
        >
          <View style={styles.modalOverlay}>
            <LinearGradient
              colors={["#ff9a9e", "#a18cd1", "#4facfe"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.modalContent, { width: "55%" }]} // updated width
            >
              {qrValue ? (
                <>
                  <Text style={styles.modalTitle}>Your QR Code</Text>
                  <View style={styles.qrContainer}>
                    <QRCode value={qrValue} size={200} />
                  </View>
                  {renderButton(
                    <Text style={styles.modalButtonText}>Close</Text>,
                    () => {
                      setQrValue(null);
                      setQrModalVisible(false);
                    },
                    true // narrow close button
                  )}
                </>
              ) : (
                <>
                  <Text style={styles.modalTitle}>QR Code Options</Text>
                  {renderButton(
                    <>
                      <Ionicons name="person-outline" size={20} color="#fff" />
                      <Text style={[styles.modalButtonText, { marginLeft: 10 }]}>
                        For Me
                      </Text>
                    </>,
                    () => handleShowQR("me")
                  )}
                  {renderButton(
                    <Text style={[styles.modalButtonText, { fontSize: 18 }]}>
                      Scan QR ❤️
                    </Text>,
                    () => handleShowQR("care")
                  )}
                  {renderButton(
                    <Text style={styles.modalButtonText}>Close</Text>,
                    () => {
                      setQrModalVisible(false);
                    },
                    true // narrow close button
                  )}
                </>
              )}
            </LinearGradient>
          </View>
        </Modal>

        {/* QR Scanner Modal */}
        <Modal
          transparent={false}
          visible={scannerVisible}
          animationType="slide"
          onRequestClose={() => setScannerVisible(false)}
        >
          <View style={{ flex: 1 }}>
            {hasPermission === null ? (
              <Text style={{ textAlign: "center", marginTop: 20 }}>
                Requesting camera permission...
              </Text>
            ) : hasPermission === false ? (
              <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <Text>No access to camera</Text>
              </View>
            ) : (
              <BarCodeScanner
                onBarCodeScanned={handleScan}
                style={{ flex: 1 }}
              />
            )}
            <TouchableOpacity
              style={[styles.button, { margin: 20, width: "50%", alignSelf: "center" }]}
              onPress={() => setScannerVisible(false)}
            >
              <Text style={styles.buttonText}>Close Scanner</Text>
            </TouchableOpacity>
          </View>
        </Modal>

        {scannedData && (
          <Text style={{ color: "#fff", marginTop: 20, textAlign: "center" }}>
            Scanned: {scannedData}
          </Text>
        )}

        <Text style={styles.version}>App Version: 1.0.0</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gradientBackground: { ...StyleSheet.absoluteFillObject },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  header: {
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 40,
    color: "#fff",
    textAlign: "center",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 25,
    marginVertical: 10,
    width: "70%",
    justifyContent: "flex-start",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonText: { fontSize: 18, fontWeight: "600", marginLeft: 12, color: "#fff", flexShrink: 1 },
  version: { marginTop: 40, fontSize: 16, color: "#fff" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },
  modalContent: {
    padding: 25,
    borderRadius: 20,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#fff",
    textAlign: "center",
  },
  modalButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 18,
    marginVertical: 8,
    width: "70%",
  },
  dimButton: { backgroundColor: "rgba(0,0,0,0.35)" },
  modalButtonText: { fontSize: 18, fontWeight: "600", color: "#fff", textAlign: "center" },
  qrContainer: {
    backgroundColor: "rgba(0,0,0,0.35)",
    padding: 20,
    borderRadius: 25,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
