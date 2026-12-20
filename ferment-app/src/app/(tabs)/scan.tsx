import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Field, Row, Screen, T } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { normalizeCode } from '@/lib/ids';
import { parseBatchQr } from '@/lib/qr';
import { useStore } from '@/lib/store';

type Result = { kind: 'missing'; id: string } | { kind: 'foreign'; text: string } | null;

export default function ScanScreen() {
  const t = useTheme();
  const { getBatch } = useStore();
  const [permission, requestPermission] = useCameraPermissions();
  const [focused, setFocused] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [code, setCode] = useState('');
  const lock = useRef(false);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      lock.current = false;
      return () => setFocused(false);
    }, []),
  );

  const open = useCallback(
    (id: string) => {
      if (getBatch(id)) {
        setResult(null);
        router.push(`/batch/${id}`);
      } else {
        setResult({ kind: 'missing', id });
      }
    },
    [getBatch],
  );

  const onScanned = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (lock.current) return;
      lock.current = true;
      const id = parseBatchQr(data);
      if (id) open(id);
      else setResult({ kind: 'foreign', text: data });
      // Let the same code be scanned again after a pause.
      setTimeout(() => (lock.current = false), 2000);
    },
    [open],
  );

  return (
    <Screen>
      <T muted>Point the camera at a jar’s QR label to open that batch.</T>

      {!permission ? null : permission.granted ? (
        <View style={[styles.cameraWrap, { borderColor: t.border }]}>
          {focused ? (
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={onScanned}
            />
          ) : null}
          <View pointerEvents="none" style={[styles.frame, { borderColor: '#ffffffcc' }]} />
        </View>
      ) : (
        <Card>
          <T variant="heading">Camera access needed</T>
          <T muted>
            The scanner uses your camera only to read QR labels. Nothing is recorded or uploaded.
          </T>
          {permission.canAskAgain ? (
            <Button title="Allow camera" icon="camera-outline" onPress={requestPermission} />
          ) : (
            <T muted>Camera access was refused. Turn it on for this app in your phone’s settings.</T>
          )}
        </Card>
      )}

      {result?.kind === 'missing' ? (
        <Card>
          <T variant="heading">Batch {result.id} isn’t on this phone</T>
          <T muted>
            The label is one of ours, but its record isn’t stored here. Batches are saved on the phone that created the
            label. To view it here, export a backup on that phone and import it under Tools → Backup.
          </T>
        </Card>
      ) : null}
      {result?.kind === 'foreign' ? (
        <Card>
          <T variant="heading">Not a ferment label</T>
          <T muted>This QR code contains:</T>
          <T selectable>{result.text}</T>
        </Card>
      ) : null}

      <Card>
        <T variant="heading">Enter a code instead</T>
        <T muted>Each label shows its 8-character code under the QR.</T>
        <Row>
          <View style={{ flex: 1 }}>
            <Field
              label="Label code"
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder="e.g. K7Q2MXRA"
              onSubmitEditing={() => code && open(normalizeCode(code))}
            />
          </View>
        </Row>
        <Button title="Open" variant="secondary" disabled={!code.trim()} onPress={() => open(normalizeCode(code))} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cameraWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: { width: '65%', aspectRatio: 1, borderWidth: 3, borderRadius: Radius.md },
});
