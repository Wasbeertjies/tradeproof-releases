import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Card, Field, Row, Screen, T } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { normalizeCode } from '@/lib/ids';
import { refFromScan } from '@/lib/qr';
import { useStore } from '@/lib/store';

type Result = { kind: 'label' | 'foreign' | 'notfound'; text: string } | null;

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
      if (!getBatch(id)) return false;
      setResult(null);
      router.push(`/batch/${id}`);
      return true;
    },
    [getBatch],
  );

  const onScanned = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (lock.current) return;
      lock.current = true;
      const id = refFromScan(data);
      // One of your own jars: open its full record. Otherwise show what the label says.
      if (id && open(id)) return;
      setResult({ kind: id ? 'label' : 'foreign', text: data });
      // Let the same code be scanned again after a pause.
      setTimeout(() => (lock.current = false), 2000);
    },
    [open],
  );

  const openCode = () => {
    const id = normalizeCode(code);
    if (id && !open(id)) setResult({ kind: 'notfound', text: `No ferment with code ${id} on this phone.` });
  };

  return (
    <Screen>
      <T muted>Point the camera at a jar’s label. Your own ferments open straight away.</T>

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

      {result ? (
        <Card>
          <T variant="heading">
            {result.kind === 'label' ? 'Ferment label' : result.kind === 'notfound' ? 'Not found' : 'Not a ferment label'}
          </T>
          {result.kind === 'label' ? (
            <T muted>This jar isn’t in your records on this phone, but here is what its label says:</T>
          ) : result.kind === 'foreign' ? (
            <T muted>This QR code contains:</T>
          ) : null}
          <T selectable>{result.text}</T>
        </Card>
      ) : null}

      <Card>
        <T variant="heading">Enter a code instead</T>
        <T muted>Each label shows an 8-character code under the QR.</T>
        <Row>
          <View style={{ flex: 1 }}>
            <Field
              label="Label code"
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder="e.g. K7Q2MXRA"
              onSubmitEditing={openCode}
            />
          </View>
        </Row>
        <Button title="Open" variant="secondary" disabled={!code.trim()} onPress={openCode} />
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
