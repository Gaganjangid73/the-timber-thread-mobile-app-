import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { Asset } from 'expo-asset';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useApp } from '../context/AppContext';

type Unit = 'kg' | 'ml' | 'pcs' | 'none';

type Material = {
  id: string;
  name: string;
  quantity: string;
  unit: Unit;
  size: string;
};

const createId = () => Math.random().toString(36).slice(2, 10);

function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createStyles(colors: any) {
  return StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.bg },
    keyboard: { flex: 1 },
    scroll: { flex: 1 },
    content: { padding: 20, paddingBottom: 120, gap: 20 },
    fixedHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
      backgroundColor: colors.bg,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 4,
    },
    backButton: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surfaceMist,
    },
    title: { fontFamily: 'Fraunces', fontSize: 22, fontWeight: '500', color: colors.ink, flex: 1 },
    section: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 16,
      gap: 14,
    },
    sectionTitle: {
      fontFamily: 'HankenGrotesk',
      fontSize: 12,
      fontWeight: '600',
      color: colors.mutedSoft,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
    },
    field: { gap: 6 },
    label: {
      fontFamily: 'HankenGrotesk',
      fontSize: 13,
      fontWeight: '600',
      color: colors.ink,
    },
    input: {
      fontFamily: 'HankenGrotesk',
      fontSize: 15,
      color: colors.ink,
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    inputFocused: { borderColor: colors.forest },
    hint: { fontFamily: 'HankenGrotesk', fontSize: 11, color: colors.mutedSoft },
    row2: { flexDirection: 'row', gap: 12 },
    flex1: { flex: 1 },
    materialCard: {
      backgroundColor: colors.surfaceMist,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 14,
      gap: 12,
    },
    materialHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    materialIndex: {
      fontFamily: 'HankenGrotesk',
      fontSize: 12,
      fontWeight: '700',
      color: colors.forest,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    removeBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surface,
    },
    unitRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    unitChip: {
      flexGrow: 1,
      flexBasis: '47%',
      paddingVertical: 10,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.line,
      alignItems: 'center',
      backgroundColor: colors.bg,
    },
    unitChipActive: {
      backgroundColor: colors.forest,
      borderColor: colors.forest,
    },
    unitChipText: {
      fontFamily: 'HankenGrotesk',
      fontSize: 14,
      fontWeight: '600',
      color: colors.ink,
    },
    unitChipTextActive: { color: colors.white },
    addMaterialBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: 12,
      borderRadius: 10,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: colors.forest,
      backgroundColor: colors.surfaceMist,
    },
    addMaterialText: {
      fontFamily: 'HankenGrotesk',
      fontSize: 14,
      fontWeight: '600',
      color: colors.forest,
    },
    bottomBar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      padding: 16,
      paddingBottom: 28,
      backgroundColor: colors.bg,
      borderTopWidth: 1,
      borderTopColor: colors.line,
    },
    downloadBtn: {
      backgroundColor: colors.forest,
      borderRadius: 12,
      paddingVertical: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      shadowColor: colors.forest,
      shadowOpacity: 0.25,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 4,
    },
    downloadBtnDisabled: { opacity: 0.6 },
    downloadBtnText: {
      fontFamily: 'HankenGrotesk',
      fontSize: 16,
      fontWeight: '600',
      color: colors.white,
    },
  });
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function MaterialCardView({
  material,
  index,
  colors,
  styles,
  onChange,
  onRemove,
}: {
  material: Material;
  index: number;
  colors: any;
  styles: ReturnType<typeof createStyles>;
  onChange: (patch: Partial<Material>) => void;
  onRemove: () => void;
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.materialCard, animatedStyle]}>
      <View style={styles.materialHeader}>
        <Text style={styles.materialIndex}>Material {index + 1}</Text>
        <Pressable onPress={onRemove} style={styles.removeBtn} hitSlop={8}>
          <Ionicons name="trash-outline" size={16} color={colors.error} />
        </Pressable>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Material name</Text>
        <TextInput
          value={material.name}
          onChangeText={(v) => onChange({ name: v })}
          placeholder="e.g. Teak wood planks"
          placeholderTextColor={colors.mutedSoft}
          style={styles.input}
        />
      </View>

      <View style={styles.row2}>
        <View style={[styles.field, styles.flex1]}>
          <Text style={styles.label}>Quantity</Text>
          <TextInput
            value={material.quantity}
            onChangeText={(v) => onChange({ quantity: v.replace(/[^0-9.]/g, '') })}
            placeholder="0"
            keyboardType="decimal-pad"
            placeholderTextColor={colors.mutedSoft}
            style={styles.input}
          />
        </View>
        <View style={[styles.field, styles.flex1]}>
          <Text style={styles.label}>Size</Text>
          <TextInput
            value={material.size}
            onChangeText={(v) => onChange({ size: v })}
            placeholder="e.g. 4x8 ft"
            placeholderTextColor={colors.mutedSoft}
            style={styles.input}
          />
        </View>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Unit</Text>
        <View style={styles.unitRow}>
          {(
            [
              { v: 'kg' as Unit, label: 'Kilogram (kg)' },
              { v: 'Running feet' as Unit, label: 'Running Feet(rf)' },
              { v: 'pcs' as Unit, label: 'Pieces (pcs)' },
              { v: 'Square feet' as Unit, label: 'Square feet' },
            ]
          ).map((opt) => {
            const active = material.unit === opt.v;
            return (
              <Pressable
                key={opt.v}
                onPress={() => onChange({ unit: opt.v })}
                style={[styles.unitChip, active && styles.unitChipActive]}
              >
                <Text style={[styles.unitChipText, active && styles.unitChipTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
}

export default function MaterialRequiredScreen() {
  const router = useRouter();
  const { colors } = useApp();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [clientName, setClientName] = useState('');
  const [projectName, setProjectName] = useState('');
  const [requiredBy, setRequiredBy] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [materials, setMaterials] = useState<Material[]>([
    { id: createId(), name: '', quantity: '', unit: 'kg', size: '' },
  ]);
  const [generating, setGenerating] = useState(false);

  const updateMaterial = (id: string, patch: Partial<Material>) => {
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const removeMaterial = (id: string) => {
    setMaterials((prev) => (prev.length > 1 ? prev.filter((m) => m.id !== id) : prev));
  };

  const addMaterial = () => {
    setMaterials((prev) => [...prev, { id: createId(), name: '', quantity: '', unit: 'kg', size: '' }]);
  };

  const validate = (): string | null => {
    if (!clientName.trim()) return 'Please enter client name.';
    if (!projectName.trim()) return 'Please enter project name.';
    if (requiredBy && !/^\d{4}-\d{2}-\d{2}$/.test(requiredBy)) return 'Date must be in YYYY-MM-DD format.';
    const filled = materials.filter((m) => m.name.trim());
    if (filled.length === 0) return 'Add at least one material.';
    for (const m of filled) {
      if (!m.quantity.trim()) return `Enter quantity for "${m.name}".`;
    }
    return null;
  };

  const buildHtml = async (logoBase64: string | null) => {
    const rows = materials
      .filter((m) => m.name.trim())
      .map((m, i) => {
        const unitLabel =
          m.unit === 'none' ? '' : m.unit === 'pcs' ? 'pcs' : m.unit;
        const qty = m.quantity
          ? unitLabel
            ? `${m.quantity} ${unitLabel}`
            : m.quantity
          : '—';
        const size = m.size.trim() ? m.size : '—';
        const unitCell = m.unit === 'none' ? '—' : m.unit;
        return `<tr>
          <td>${i + 1}</td>
          <td>${escapeHtml(m.name)}</td>
          <td>${escapeHtml(qty)}</td>
          <td>${escapeHtml(size)}</td>
          <td>${escapeHtml(unitCell)}</td>
        </tr>`;
      })
      .join('');

    const logoImg = logoBase64
      ? `<img src="data:image/png;base64,${logoBase64}" alt="logo" style="width:56px;height:56px;border-radius:8px;" />`
      : `<div style="width:62px;height:62px;border-radius:12px;background:#3f7f67;display:flex;align-items:center;justify-content:center;color:#fff;font-family:Fraunces,serif;font-size:26px;font-weight:500;">T</div>`;

    const requiredText = requiredBy || 'As soon as possible';
    const issued = todayStr();

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Material Required - The Timber Thread</title>
<style>
  @page { margin: 22mm 18mm; }
  * { box-sizing: border-box; }
  body {
    font-family: 'Hanken Grotesk', -apple-system, 'Segoe UI', sans-serif;
    color: #0f241d;
    margin: 0;
    padding: 0;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .page { position: relative; }

  /* Top accent bar */
  .accent-bar {
    height: 6px;
    background: linear-gradient(90deg, #183d33 0%, #3f7f67 55%, #b8862f 100%);
    border-radius: 3px;
    margin-bottom: 22px;
  }

  /* Header */
  .header {
    display: flex;
    align-items: center;
    gap: 18px;
    padding-bottom: 18px;
    border-bottom: 1px solid #d9e2da;
    margin-bottom: 22px;
  }
  .logo-wrap {
    width: 62px;
    height: 62px;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #d9e2da;
    background: #f3f6f3;
    flex-shrink: 0;
  }
  .logo-wrap img { width: 100%; height: 100%; object-fit: cover; }
  .logo-fallback {
    width: 62px; height: 62px; border-radius: 12px;
    background: #183d33; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Fraunces', Georgia, serif; font-size: 26px; font-weight: 500;
  }
  .brand-block { flex: 1; }
  .brand {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 26px;
    font-weight: 500;
    letter-spacing: 0.3px;
    margin: 0;
    color: #183d33;
  }
  .tagline {
    font-size: 11px;
    color: rgba(24,61,51,0.62);
    margin-top: 2px;
    letter-spacing: 1.6px;
    text-transform: uppercase;
    font-weight: 600;
  }
  .doc-pill {
    text-align: right;
  }
  .doc-pill .label {
    font-size: 9px;
    letter-spacing: 1.4px;
    text-transform: uppercase;
    color: rgba(24,61,51,0.55);
    font-weight: 700;
  }
  .doc-pill .value {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 17px;
    color: #183d33;
    margin-top: 2px;
  }
  .doc-pill .ref {
    font-size: 10px;
    color: rgba(24,61,51,0.5);
    margin-top: 2px;
  }

  /* Title row */
  .title-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: 18px;
  }
  .docTitle {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 22px;
    font-weight: 500;
    color: #183d33;
    margin: 0;
  }
  .docSubtitle {
    font-size: 12px;
    color: rgba(24,61,51,0.6);
    font-style: italic;
  }

  /* Meta grid */
  .meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border: 1px solid #d9e2da;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 26px;
    background: #ffffff;
  }
  .metaItem {
    padding: 14px 18px;
    border-right: 1px solid #d9e2da;
    border-bottom: 1px solid #d9e2da;
  }
  .metaItem:nth-child(2n) { border-right: none; }
  .metaItem:nth-last-child(-n+2) { border-bottom: none; }
  .metaLabel {
    font-size: 9.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 1.1px;
    color: rgba(24,61,51,0.55);
    margin-bottom: 5px;
  }
  .metaValue {
    font-size: 15px;
    font-weight: 600;
    color: #0f241d;
    line-height: 1.25;
  }

  /* Table */
  .table-wrap {
    border: 1px solid #d9e2da;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 24px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  thead th {
    background: #183d33;
    color: #ffffff;
    padding: 12px 14px;
    text-align: left;
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.9px;
    border-bottom: 2px solid #b8862f;
  }
  thead th:first-child { text-align: center; width: 42px; }
  tbody td {
    padding: 12px 14px;
    font-size: 13px;
    border-bottom: 1px solid #e7ede7;
    color: #0f241d;
    vertical-align: top;
  }
  tbody tr:last-child td { border-bottom: none; }
  tbody tr:nth-child(even) td { background: #f7faf7; }
  .idx { text-align: center; color: rgba(24,61,51,0.5); font-weight: 700; }
  .mat-name { font-weight: 600; color: #183d33; }
  .empty-row td {
    text-align: center; color: rgba(24,61,51,0.5); font-style: italic; padding: 22px;
  }

  /* Footer / seal */
  .footer {
    margin-top: 30px;
    padding-top: 22px;
    border-top: 1px solid #d9e2da;
    display: flex;
    align-items: center;
    gap: 26px;
  }
  .seal-wrap {
    position: relative;
    width: 118px; height: 118px;
    flex-shrink: 0;
  }
  .seal {
    width: 118px; height: 118px;
    border-radius: 50%;
    border: 2.5px solid #183d33;
    background: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: #183d33;
    font-family: 'Fraunces', Georgia, serif;
    position: relative;
    box-shadow: inset 0 0 0 6px #f3f6f3, inset 0 0 0 7px #d9e2da;
  }
  .seal::before {
    content: '';
    position: absolute;
    inset: 14px;
    border-radius: 50%;
    border: 1px dashed rgba(184,134,47,0.7);
  }
  .sealTop {
    font-size: 9px; font-weight: 700; letter-spacing: 1.6px;
    text-transform: uppercase; color: #b8862f;
  }
  .sealMain {
    font-size: 15px; font-weight: 500; margin: 3px 0; line-height: 1.1;
  }
  .sealBottom {
    font-size: 8px; letter-spacing: 1.2px; text-transform: uppercase;
    color: rgba(24,61,51,0.6); font-weight: 600;
  }
  .seal-ribbon {
    position: absolute;
    bottom: -6px; left: 50%; transform: translateX(-50%);
    background: #b8862f; color: #fff;
    font-size: 8.5px; font-weight: 700; letter-spacing: 1px;
    text-transform: uppercase; padding: 3px 10px; border-radius: 999px;
    box-shadow: 0 2px 6px rgba(184,134,47,0.35);
  }
  .contact {
    flex: 1;
    text-align: right;
  }
  .contactLabel {
    font-size: 9.5px; font-weight: 700; letter-spacing: 1.1px;
    text-transform: uppercase; color: rgba(24,61,51,0.55);
    margin-bottom: 6px;
  }
  .contactName {
    font-family: 'Fraunces', Georgia, serif;
    font-size: 20px; font-weight: 500; color: #183d33;
    margin: 0;
  }
  .contactTitle {
    font-size: 11.5px; color: rgba(24,61,51,0.62);
    margin: 2px 0 10px; font-style: italic;
  }
  .contactLine {
    font-size: 12.5px; color: #0f241d; margin-top: 3px;
    display: flex; align-items: center; justify-content: flex-end; gap: 6px;
  }
  .contactLine .dot {
    width: 4px; height: 4px; border-radius: 50%; background: #b8862f;
  }
  .sig-line {
    margin-top: 16px; border-top: 1px solid #0f241d;
    padding-top: 6px; font-size: 10px; color: rgba(24,61,51,0.55);
    text-align: right; letter-spacing: 0.6px; text-transform: uppercase;
  }

  .note {
    margin-top: 24px;
    padding-top: 14px;
    border-top: 1px dashed #d9e2da;
    font-size: 10px;
    color: rgba(24,61,51,0.5);
    text-align: center;
    letter-spacing: 0.3px;
  }
  .watermark {
    position: fixed; top: 42%; left: 50%; transform: translate(-50%, -50%) rotate(-28deg);
    font-family: 'Fraunces', Georgia, serif;
    font-size: 96px; font-weight: 700; color: rgba(24,61,51,0.035);
    letter-spacing: 6px; white-space: nowrap; pointer-events: none;
  }
</style>
</head>
<body>
  <div class="watermark">TIMBER THREAD</div>
  <div class="page">
    <div class="accent-bar"></div>

    <div class="header">
      <div class="logo-wrap">
        ${logoImg.replace('style="width:56px;height:56px;border-radius:8px;"', 'style="width:100%;height:100%;object-fit:cover;"')}
      </div>
      <div class="brand-block">
        <p class="brand">The Timber Thread</p>
        <p class="tagline">Crafted Timber Solutions</p>
      </div>
      <div class="doc-pill">
        <div class="label">Document</div>
        <div class="value">Material Req.</div>
        <div class="ref">Ref #MR-${issued.replace(/-/g, '')}</div>
      </div>
    </div>

    <div class="title-row">
      <h1 class="docTitle">Material Required Form</h1>
      <span class="docSubtitle">Official procurement request</span>
    </div>

    <div class="meta">
      <div class="metaItem">
        <div class="metaLabel">Client Name</div>
        <div class="metaValue">${escapeHtml(clientName)}</div>
      </div>
      <div class="metaItem">
        <div class="metaLabel">Project Name</div>
        <div class="metaValue">${escapeHtml(projectName)}</div>
      </div>
      <div class="metaItem">
        <div class="metaLabel">Required By</div>
        <div class="metaValue">${escapeHtml(requiredText)}</div>
      </div>
      <div class="metaItem">
        <div class="metaLabel">Date Issued</div>
        <div class="metaValue">${escapeHtml(issued)}</div>
      </div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Material</th>
            <th>Quantity</th>
            <th>Size</th>
            <th>Unit</th>
          </tr>
        </thead>
        <tbody>
          ${rows || '<tr class="empty-row"><td colspan="5">No materials listed</td></tr>'}
        </tbody>
      </table>
    </div>

    <div class="footer">
      <div class="seal-wrap">
        <div class="seal">
          <span class="sealTop">Official</span>
          <span class="sealMain">Timber<br/>Thread</span>
          <span class="sealBottom">Seal of Approval</span>
        </div>
        <span class="seal-ribbon">Verified</span>
      </div>
      <div class="contact">
        <div class="contactLabel">Contact Person</div>
        <h2 class="contactName">Ramesh Chand Jangid</h2>
        <p class="contactTitle">Procurement & Material Head</p>
        <div class="contactLine"><span class="dot"></span>Mobile: 9929836232</div>
        <div class="contactLine"><span class="dot"></span>The Timber Thread</div>
        <div class="sig-line">Authorized Signature</div>
      </div>
    </div>

    <p class="note">This document is auto-generated by The Timber Thread material management system. Please verify all quantities before procurement.</p>
  </div>
</body>
</html>`;
  };

  const handleDownload = async () => {
    const err = validate();
    if (err) {
      Alert.alert('Missing information', err);
      return;
    }
    setGenerating(true);
    try {
      let logoBase64: string | null = null;
      try {
        const assets = await Asset.loadAsync(require('../assest/logo.png'));
        const uri = assets[0]?.localUri;
        if (uri) {
          logoBase64 = await FileSystem.readAsStringAsync(uri, {
            encoding: FileSystem.EncodingType.Base64,
          });
        }
      } catch {
        logoBase64 = null;
      }

      const html = await buildHtml(logoBase64);
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Material Required PDF',
          UTI: 'com.adobe.pdf',
        });
      } else {
        Alert.alert('PDF ready', `Saved to ${uri}`);
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to generate PDF.');
    } finally {
      setGenerating(false);
    }
  };

  const addBtnScale = useSharedValue(1);
  const addBtnStyle = useAnimatedStyle(() => ({ transform: [{ scale: addBtnScale.value }] }));

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.fixedHeader}>
          <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={8}>
            <Ionicons name="chevron-back" size={24} color={colors.ink} />
          </Pressable>
          <Text style={styles.title}>Material Required</Text>
        </View>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Client & Project</Text>
            <View style={styles.field}>
              <Text style={styles.label}>Client name</Text>
              <TextInput
                value={clientName}
                onChangeText={setClientName}
                placeholder="Enter client name"
                placeholderTextColor={colors.mutedSoft}
                style={styles.input}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Project name</Text>
              <TextInput
                value={projectName}
                onChangeText={setProjectName}
                placeholder="Enter project name"
                placeholderTextColor={colors.mutedSoft}
                style={styles.input}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Required by (date)</Text>
              <Pressable
                onPress={() => setShowDatePicker(true)}
                style={styles.input}
              >
                <Text
                  style={{
                    fontFamily: 'HankenGrotesk',
                    fontSize: 15,
                    color: requiredBy ? colors.ink : colors.mutedSoft,
                  }}
                >
                  {requiredBy || 'Select date (optional)'}
                </Text>
              </Pressable>
              {requiredBy ? (
                <Pressable onPress={() => setRequiredBy('')} hitSlop={6} style={{ alignSelf: 'flex-end' }}>
                  <Text style={styles.hint}>Clear</Text>
                </Pressable>
              ) : null}
              <Text style={styles.hint}>When the material is needed (optional, defaults to ASAP).</Text>
            </View>
            {showDatePicker ? (
              <DateTimePicker
                value={requiredBy ? new Date(requiredBy) : new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                minimumDate={new Date()}
                onChange={(event, date) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (event.type === 'set' && date) {
                    const y = date.getFullYear();
                    const m = String(date.getMonth() + 1).padStart(2, '0');
                    const d = String(date.getDate()).padStart(2, '0');
                    setRequiredBy(`${y}-${m}-${d}`);
                  }
                }}
              />
            ) : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Materials</Text>
            {materials.map((m, i) => (
              <MaterialCardView
                key={m.id}
                material={m}
                index={i}
                colors={colors}
                styles={styles}
                onChange={(patch) => updateMaterial(m.id, patch)}
                onRemove={() => removeMaterial(m.id)}
              />
            ))}
            <AnimatedPressable
              style={[styles.addMaterialBtn, addBtnStyle]}
              onPressIn={() => {
                // eslint-disable-next-line react-hooks/immutability
                addBtnScale.value = withSpring(0.97);
              }}
              onPressOut={() => {
                // eslint-disable-next-line react-hooks/immutability
                addBtnScale.value = withSpring(1);
              }}
              onPress={addMaterial}
            >
              <Ionicons name="add-circle-outline" size={20} color={colors.forest} />
              <Text style={styles.addMaterialText}>Add another material</Text>
            </AnimatedPressable>
          </View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <Pressable
            onPress={handleDownload}
            disabled={generating}
            style={[styles.downloadBtn, generating && styles.downloadBtnDisabled]}
          >
            <Ionicons name="document-text-outline" size={20} color={colors.white} />
            <Text style={styles.downloadBtnText}>
              {generating ? 'Generating PDF…' : 'Download PDF'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
