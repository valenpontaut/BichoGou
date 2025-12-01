import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from '../lib/firebase';
import { SignInScreen } from './SigninScreen';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from '../styles/theme';
import BichoGouLogo from '../styles/logo';
import { registerForPushNotifications } from '../services/push_notifications';
import GridBackground from '../shared/components/gridBackgraound';
import { PixelButton } from '../shared/components/PixelButton';
import { PixelFrame } from '../styles/PixelFrame';
import AppAlert from '../shared/components/AppAlert';
import { ScrollView } from 'react-native-gesture-handler';

interface LoginScreenProps {
  onLogin?: () => void;
  onSignUp?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [singinin, setSigninin] = useState(false);
  const [appAlertVisible, setAppAlertVisible] = useState(false);
  const [appAlertTitle, setAppAlertTitle] = useState('');
  const [appAlertMessage, setAppAlertMessage] = useState('');

  const cleanEmail = (raw?: string) =>
    (raw ?? "")
      .normalize("NFKC")
      .trim()
      .replace(/\u200B/g, ""); // elimina zero-width chars
  
  const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

  const signIn = async () => {
    const e = cleanEmail(email);
    const p = password ?? "";
    
    if (!isEmail(e)) {
      setAppAlertTitle('Email inválido');
      setAppAlertMessage('Revisá el formato de tu correo.');
      setAppAlertVisible(true);
      return;
    }
    if (!p) {
      setAppAlertTitle('Contraseña requerida');
      setAppAlertMessage('Ingresá tu contraseña.');
      setAppAlertVisible(true);
      return;
    }

    try {
      setIsLoading(true);
      const cred = await signInWithEmailAndPassword(auth, e, p);
      if (cred) onLogin?.();
      await registerForPushNotifications(cred.user?.uid);
    } catch (error: any) {
      console.log("auth error:", error?.code, error?.message);
      const msg =
        error?.code === "auth/invalid-email" ? "El correo no tiene un formato válido." :
        error?.code === "auth/user-not-found" ? "No existe un usuario con ese correo." :
        error?.code === "auth/wrong-password" ? "La contraseña es incorrecta." :
        error?.code === "auth/invalid-credential" ? "Credenciales inválidas" :
        error?.message;
      setAppAlertTitle('Error al iniciar sesión');
      setAppAlertMessage(msg);
      setAppAlertVisible(true);
    } finally {
      setIsLoading(false);
    }
  }

  const signUp = async () => {
    const e = cleanEmail(email);
    const p = password ?? "";

    if (!isEmail(e)) {
      setAppAlertTitle('Email inválido');
      setAppAlertMessage('Revisá el formato de tu correo.');
      setAppAlertVisible(true);
      return;
    }
    if (p.length < 6) {
      setAppAlertTitle('Contraseña débil');
      setAppAlertMessage('Debe tener al menos 6 caracteres.');
      setAppAlertVisible(true);
      return;
    }

    try {
      setIsLoading(true);
      const cred = await createUserWithEmailAndPassword(auth, e, p);
  if (cred) onSignUp?.();
    } catch (error: any) {
      console.log("signup error:", error?.code, error?.message);
      const msg =
        error?.code === "auth/email-already-in-use"
          ? "Ese correo ya está registrado."
          : error?.code === "auth/invalid-email"
          ? "El correo no tiene un formato válido."
          : "No pudimos registrar tu cuenta.";
      setAppAlertTitle('Error al registrarse');
      setAppAlertMessage(msg);
      setAppAlertVisible(true);
    } finally {
      setIsLoading(false);
    }
  }

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setAppAlertTitle('Error');
      setAppAlertMessage('Por favor completa todos los campos');
      setAppAlertVisible(true);
      return;
    }

    signIn();
  };

  const handleLoginGoogle = () => {
    setAppAlertTitle('Login Social');
    setAppAlertMessage("Iniciando sesión con 'Google'...");
    setAppAlertVisible(true);
    // Simular login social exitoso
    setTimeout(() => {
      setAppAlertVisible(false);
      onLogin?.(); // Navegar a la app principal
    }, 500);
    return;
  };

  const handleForgotPassword = () => {
    setAppAlertTitle('Recuperar contraseña');
    setAppAlertMessage('Funcionalidad próximamente disponible');
    setAppAlertVisible(true);
  };

  const handleSignUp = () => {
    setSigninin(true)
  };

  if (singinin) {
    return (
      // Cuando el usuario se registra con éxito en SignInScreen
      // queremos llevarlo a la creación de mascota (onSignUp)
      // en lugar de navegar directamente a la app principal (onLogin).
      <SignInScreen onSuccess={() => onSignUp?.()} onReturn={() => setSigninin(false)} />
    )
  }

  return (
    <GridBackground>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
            <ScrollView>
            <View style={styles.content}>
              {/* Header */}
              <View style={styles.header}>
                <View style={styles.logoContainer}>
                  <Image 
                    source={require('../../assets/bichogou.png')} 
                    style={styles.logo}
                    resizeMode="contain"
                  />
                </View>
                <View style={{ padding: 10}}><BichoGouLogo size={37} /></View>
                <Text style={styles.subtitle}>Conecta con tu comunidad local</Text>
              </View>

              {/* Form */}
              <View style={styles.form}>
                
                {/* Email Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Correo electrónico</Text>
                  <PixelFrame theme='default' background={true}>
                    <View style={styles.inputWrapper}>
                      <Ionicons name="mail-outline" size={20} color={COLORS.greyText} style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="tu@email.com"
                        placeholderTextColor={COLORS.greyText}
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                    </View>
                  </PixelFrame>
                </View>

                {/* Password Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.inputLabel}>Contraseña</Text>
                  <PixelFrame theme='default' background={true}>
                    <View style={styles.inputWrapper}>
                      <Ionicons name="lock-closed-outline" size={20} color={COLORS.greyText} style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="••••••••"
                        placeholderTextColor={COLORS.greyText}
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.eyeIcon}
                      >
                        <Ionicons 
                          name={showPassword ? "eye-off-outline" : "eye-outline"} 
                          size={20} 
                          color={COLORS.greyText}
                        />
                      </TouchableOpacity>
                    </View>
                  </PixelFrame>
                </View>

                {/* Forgot Password */}
                <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotPassword}>
                  <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
                </TouchableOpacity>

                {/* Login Button */}
                <View style={styles.pixelButtonContainer}>
                  <PixelButton
                    theme="default"
                    selected={isLoading}
                    text={isLoading ? 'Iniciando...' : 'INICIAR SESION'}
                    onPress={handleLogin}
                    size={"l"}
                  />
                </View>

                {/* Divider */}
                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>o</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Social Login */}
                <View style={styles.pixelButtonContainer}>
                  <PixelButton
                    theme="default"
                    text="Iniciar con Google"
                    onPress={handleLoginGoogle}
                    size={"xl"}
                  />
                </View>
              </View>

              {/* Footer */}
              <View style={styles.footer}>
                <Text style={styles.footerText}>¿No tienes cuenta?</Text>
                  <TouchableOpacity onPress={handleSignUp}>
                    <Text style={styles.signUpText}>Regístrate</Text>
                  </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        <AppAlert
          visible={appAlertVisible}
          title={appAlertTitle}
          message={appAlertMessage}
          themeKey={'default'}
          onClose={() => setAppAlertVisible(false)}
        />
      </SafeAreaView>
    </GridBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: COLORS.colorBackground,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  logo: {
    width: 50,
    height: 50,
  },
  title: {
    fontSize: FONT_SIZE.Title1,
    fontFamily: FONT_FAMILY.titles,
    color: COLORS.mainText,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
    textAlign: 'center',
  },
  form: {
    flex: 1,
  },
  inputContainer: {
    marginBottom: SPACING.md + 4,
  },
  inputLabel: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
    marginBottom: SPACING.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZE.Regular2,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
  },
  eyeIcon: {
    padding: 4,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: SPACING.xl,
  },
  forgotPasswordText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.mainText,
  },
  pixelButtonContainer: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.primary + '40',
  },
  dividerText: {
    marginHorizontal: SPACING.md,
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  footer: {
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  footerText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.regularText,
    color: COLORS.text,
  },
  signUpText: {
    fontSize: FONT_SIZE.Regular3,
    fontFamily: FONT_FAMILY.highlightedText,
    color: COLORS.primary,
  },
});
