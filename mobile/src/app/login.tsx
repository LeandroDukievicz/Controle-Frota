import { ArrowRight, Check, Eye, EyeOff, Fingerprint, Lock, ShieldCheck, User } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Field } from '@/components/Field';
import { FormScreen } from '@/components/FormScreen';
import { LinkButton } from '@/components/Section';
import { Txt } from '@/components/Txt';
import { CURRENT_USER } from '@/data/mock';
import { APP_VERSION, BRAND } from '@/lib/brand';
import { comingSoon } from '@/lib/comingSoon';
import { useAppState } from '@/state/AppState';
import { useAppTheme } from '@/theme/ThemeProvider';

export default function LoginScreen() {
  const { signIn } = useAppState();
  const { colors } = useAppTheme();
  const [login, setLogin] = useState(CURRENT_USER.login);
  const [password, setPassword] = useState('demonstracao');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [showErrors, setShowErrors] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const submit = () => {
    if (loading) return;
    if (!login.trim() || !password) {
      setShowErrors(true);
      return;
    }
    setLoading(true);
    // Simula a ida ao servidor; a autenticação real entra com o backend.
    timer.current = setTimeout(signIn, 700);
  };

  return (
    <FormScreen>
      <View style={styles.main}>
        <View style={styles.brand}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <ShieldCheck size={22} color={colors.primaryFg} strokeWidth={2.2} />
          </View>
          <View>
            <Txt size={20} weight={800} style={styles.tight}>
              {BRAND}
            </Txt>
            <Txt size={12} color="fg3">
              Controle de frota corporativa
            </Txt>
          </View>
        </View>

        <View style={styles.hero}>
          <Txt size={26} weight={700} accessibilityRole="header" style={styles.tight}>
            Bem-vinda de volta.
          </Txt>
          <Txt size={15} color="fg3">
            Acesse com sua matrícula corporativa.
          </Txt>
        </View>

        <View style={styles.form}>
          <Field
            label="Matrícula ou e-mail"
            icon={User}
            value={login}
            onChangeText={setLogin}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            error={showErrors && !login.trim() && 'Informe sua matrícula ou e-mail.'}
          />
          <Field
            label="Senha"
            icon={Lock}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
            error={showErrors && !password && 'Informe sua senha.'}
            trailing={
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                hitSlop={12}
                onPress={() => setShowPassword((v) => !v)}>
                {showPassword ? <EyeOff size={18} color={colors.fg3} /> : <Eye size={18} color={colors.fg3} />}
              </Pressable>
            }
          />
          <View style={styles.row}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: remember }}
              hitSlop={10}
              onPress={() => setRemember((v) => !v)}
              style={styles.remember}>
              <View
                style={[
                  styles.checkbox,
                  { borderColor: remember ? colors.primary : colors.border2, backgroundColor: remember ? colors.primary : 'transparent' },
                ]}>
                {remember && <Check size={12} color={colors.primaryFg} strokeWidth={3} />}
              </View>
              <Txt size={13} color="fg2">
                Manter conectada
              </Txt>
            </Pressable>
            <LinkButton label="Esqueci a senha" onPress={() => comingSoon('Recuperar senha')} />
          </View>
          <Button label="Entrar" iconRight={ArrowRight} loading={loading} onPress={submit} style={styles.submit} />
        </View>

        <View style={styles.divider}>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
          <Txt size={11} weight={600} color="fg3">
            OU
          </Txt>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
        </View>
        <Button variant="ghost" icon={Fingerprint} label="Entrar com biometria" onPress={() => comingSoon('Entrar com biometria')} />
      </View>

      <Txt size={11} color="fg3" style={styles.footer}>
        v{APP_VERSION} · Cliente: <Txt size={11} color="fg3" mono>PIROZZI LOG</Txt>
      </Txt>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, paddingHorizontal: 4 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 40 },
  logo: { width: 44, height: 44, borderRadius: 12, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  tight: { letterSpacing: -0.4 },
  hero: { marginTop: 56, gap: 6 },
  form: { marginTop: 28, gap: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  checkbox: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  submit: { marginTop: 8 },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 20, marginBottom: 16 },
  line: { flex: 1, height: 1 },
  footer: { textAlign: 'center', marginTop: 24 },
});
