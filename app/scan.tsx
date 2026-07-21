import { CameraView, useCameraPermissions } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/primary-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Gradients, Radius } from '@/constants/theme';
import { ApiError, documentApi } from '@/lib/api';
import { SUPPORTED_LANGUAGES } from '@/lib/languages';

// Keep the uploaded image well under Groq's per-image limit and fast to upload.
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.6;

export default function ScanScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);

  const [targetLanguage, setTargetLanguage] = useState<string>(SUPPORTED_LANGUAGES[0]);
  const [isPickerVisible, setIsPickerVisible] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onCapture = async () => {
    if (!cameraRef.current || isProcessing) {
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
      if (!photo) {
        throw new Error('Could not capture photo');
      }

      const rendered = await ImageManipulator.manipulate(photo.uri)
        .resize({ width: MAX_DIMENSION })
        .renderAsync();
      const saved = await rendered.saveAsync({
        compress: JPEG_QUALITY,
        format: SaveFormat.JPEG,
        base64: true,
      });

      if (!saved.base64) {
        throw new Error('Could not process photo');
      }

      const document = await documentApi.scan({
        imageBase64: saved.base64,
        targetLanguage,
      });
      router.replace(`/result/${document.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'upgrade_required') {
        router.replace('/paywall');
        return;
      }
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not translate this document. Please try again.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (!permission) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator color={Colors.dark.tint} />
      </ThemedView>
    );
  }

  if (!permission.granted) {
    return (
      <LinearGradient colors={Gradients.hero} style={styles.flex}>
        <SafeAreaView style={styles.flex}>
          <View style={styles.permissionContent}>
            <LinearGradient colors={Gradients.brand} style={styles.permissionBadge}>
              <IconSymbol name="camera.fill" size={34} color={Colors.dark.onTint} />
            </LinearGradient>
            <ThemedText type="subtitle" style={styles.permissionTitle}>
              Camera access needed
            </ThemedText>
            <ThemedText style={styles.permissionBody}>
              LexiMate needs your camera to photograph documents you want translated.
            </ThemedText>
            <View style={styles.permissionActions}>
              <PrimaryButton title="Grant Access" onPress={requestPermission} />
              <PrimaryButton title="Not Now" variant="secondary" onPress={() => router.back()} />
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <View style={styles.flex}>
      <CameraView ref={cameraRef} style={styles.flex} facing="back" mode="picture" />

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
          <Pressable
            style={styles.iconButton}
            onPress={() => router.back()}
            disabled={isProcessing}>
            <IconSymbol name="xmark" size={20} color={Colors.dark.text} />
          </Pressable>

          <Pressable
            style={styles.languageChip}
            onPress={() => setIsPickerVisible(true)}
            disabled={isProcessing}>
            <IconSymbol name="globe" size={16} color={Colors.dark.tint} />
            <ThemedText style={styles.languageChipText}>{targetLanguage}</ThemedText>
          </Pressable>
        </View>

        <View style={styles.frameWrap} pointerEvents="none">
          <View style={styles.frame} />
        </View>

        <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 20 }]}>
          {error ? (
            <View style={styles.errorBanner}>
              <ThemedText style={{ color: Colors.dark.danger }}>{error}</ThemedText>
            </View>
          ) : null}
          <Pressable onPress={onCapture} disabled={isProcessing} style={styles.shutter}>
            {isProcessing ? (
              <ActivityIndicator color={Colors.dark.onTint} />
            ) : (
              <View style={styles.shutterInner} />
            )}
          </Pressable>
          <ThemedText style={styles.hint} lightColor="#fff" darkColor="#fff">
            {isProcessing ? 'Translating…' : 'Line up the document and tap to scan'}
          </ThemedText>
        </View>
      </View>

      <Modal visible={isPickerVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <ThemedText type="subtitle" style={styles.modalTitle}>
              Translate to
            </ThemedText>
            <FlatList
              data={SUPPORTED_LANGUAGES}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <Pressable
                  style={styles.languageRow}
                  onPress={() => {
                    setTargetLanguage(item);
                    setIsPickerVisible(false);
                  }}>
                  <ThemedText
                    style={item === targetLanguage ? styles.languageRowActive : undefined}>
                    {item}
                  </ThemedText>
                  {item === targetLanguage ? (
                    <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.dark.tint} />
                  ) : null}
                </Pressable>
              )}
              style={styles.modalList}
            />
            <PrimaryButton
              title="Close"
              variant="secondary"
              onPress={() => setIsPickerVisible(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  permissionContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  permissionBadge: {
    width: 76,
    height: 76,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  permissionTitle: {
    marginTop: 4,
  },
  permissionBody: {
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 8,
    paddingHorizontal: 12,
  },
  permissionActions: {
    width: '100%',
    gap: 12,
    marginTop: 8,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,7,12,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  languageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(5,7,12,0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  languageChipText: {
    fontWeight: '700',
    color: Colors.dark.text,
  },
  frameWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  frame: {
    width: '100%',
    aspectRatio: 0.7,
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: 'rgba(59,130,246,0.85)',
  },
  bottomBar: {
    alignItems: 'center',
    gap: 14,
  },
  errorBanner: {
    marginHorizontal: 24,
    borderRadius: Radius.sm,
    padding: 10,
    backgroundColor: 'rgba(5,7,12,0.85)',
  },
  shutter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: Colors.dark.tint,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5,7,12,0.35)',
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.dark.tint,
  },
  hint: {
    fontSize: 13,
    opacity: 0.9,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalSheet: {
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    backgroundColor: Colors.dark.backgroundElevated,
    padding: 20,
    paddingBottom: 28,
    maxHeight: '70%',
    gap: 16,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.dark.border,
    alignSelf: 'center',
  },
  modalTitle: {
    textAlign: 'center',
  },
  modalList: {
    borderRadius: Radius.md,
    backgroundColor: Colors.dark.card,
  },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.dark.border,
  },
  languageRowActive: {
    color: Colors.dark.tint,
    fontWeight: '700',
  },
});
