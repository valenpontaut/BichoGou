import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { useState, useEffect } from "react";
import AppAlert from '../AppAlert';
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from "../../../styles/theme";
import { PixelButton } from "../index";
import { useTheme } from "../../../features/pet/hooks/useTheme";
import { getCurrentUser, updateUser, updateUserEmail } from "../../../services/user";
import { auth } from "../../../lib/firebase";
import { PixelFrame } from "../../../styles/PixelFrame";
import ChangePasswordModal from "./ChangePasswordModal";
import DeleteAccountModal from "./DeleteAccountModal";
import { Ionicons } from "@expo/vector-icons";

export type AccountSettingsProps = {
    onLogout?: () => void;
};

export 
const AccountSettings: React.FC<AccountSettingsProps> = ({ onLogout }) => {
    const theme = useTheme();
    const [name, setName] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [location, setLocation] = useState('');
    const [email, setEmail] = useState('');
    const [changePasswordVisible, setChangePasswordVisible] = useState(false);
    const [deleteAccountVisible, setDeleteAccountVisible] = useState(false);
    const [loading, setLoading] = useState(true);
    const [appAlertVisible, setAppAlertVisible] = useState(false);
    const [appAlertTitle, setAppAlertTitle] = useState('');
    const [appAlertMessage, setAppAlertMessage] = useState('');

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            const user = await getCurrentUser();
            const authUser = auth.currentUser;
            
            if (user) {
                setName(user.name || '');
                setBirthDate(user.birthDate ? user.birthDate.toISOString().split('T')[0] : '');
                setLocation(user.location || '');
            }
            
            if (authUser) {
                setEmail(authUser.email || '');
            }
        } catch (error) {
            console.error('Error al cargar datos:', error);
            setAppAlertTitle('Error');
            setAppAlertMessage('No se pudieron cargar los datos del usuario');
            setAppAlertVisible(true);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        const authUser = auth.currentUser;
        if (!authUser) {
            setAppAlertTitle('Error');
            setAppAlertMessage('No hay usuario autenticado');
            setAppAlertVisible(true);
            return;
        }

        // Validar fecha de nacimiento
        if (birthDate) {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(birthDate)) {
                setAppAlertTitle('Error');
                setAppAlertMessage('Formato de fecha inválido. Usa el formato AAAA-MM-DD');
                setAppAlertVisible(true);
                return;
            }

            const parsedDate = new Date(birthDate);
            if (isNaN(parsedDate.getTime())) {
                setAppAlertTitle('Error');
                setAppAlertMessage('La fecha ingresada no es válida');
                setAppAlertVisible(true);
                return;
            }

            // Validar que la fecha no sea futura
            if (parsedDate > new Date()) {
                setAppAlertTitle('Error');
                setAppAlertMessage('La fecha de nacimiento no puede ser futura');
                setAppAlertVisible(true);
                return;
            }

            // Validar edad mínima (por ejemplo, 13 años)
            const thirteenYearsAgo = new Date();
            thirteenYearsAgo.setFullYear(thirteenYearsAgo.getFullYear() - 13);
            if (parsedDate > thirteenYearsAgo) {
                setAppAlertTitle('Error');
                setAppAlertMessage('Debes tener al menos 13 años para usar la aplicación');
                setAppAlertVisible(true);
                return;
            }
        }

        try {
            // Actualizar datos de Firestore
            const updateData: any = {
                location,
            };
            
            // Solo incluir birthDate si tiene valor
            if (birthDate) {
                updateData.birthDate = new Date(birthDate);
                updateData.name = name;
            }
                  
            await updateUser(authUser.uid, updateData);

            // Actualizar email si cambió
            if (email !== authUser.email) {
                await updateUserEmail(email);
            }

            setAppAlertTitle('Éxito');
            setAppAlertMessage('Datos actualizados correctamente');
            setAppAlertVisible(true);
        } catch (error: any) {
            console.error('Error al actualizar:', error);
            
            // Traducir errores comunes de Firebase
            let errorMessage = 'No se pudieron actualizar los datos';
            
            if (error.code === 'auth/invalid-email') {
                errorMessage = 'El formato del email es inválido';
            } else if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'Este email ya está en uso';
            } else if (error.code === 'auth/requires-recent-login') {
                errorMessage = 'Por seguridad, debes volver a iniciar sesión para cambiar el email';
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            setAppAlertTitle('Error');
            setAppAlertMessage(errorMessage);
            setAppAlertVisible(true);
        }
    };

    if (loading) {
        return <Text style={styles.detailText}>Cargando...</Text>;
    }

    return (
        <View style={styles.accountContainer}>
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Nombre</Text>
                <PixelFrame theme={theme} background={true} style={styles.frame}>
                    <TextInput
                        style={styles.input}
                        value={name}
                        onChangeText={setName}
                        placeholder="Tu nombre"
                        placeholderTextColor={COLORS.shadow}
                    />
                </PixelFrame>
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Fecha de nacimiento</Text>
                <PixelFrame theme={theme} background={true} style={styles.frame}>
                    <TextInput
                        style={styles.input}
                        value={birthDate}
                        onChangeText={setBirthDate}
                        placeholder="AAAA-MM-DD"
                        placeholderTextColor={COLORS.shadow}
                    />
                </PixelFrame>
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Ubicación</Text>
                <PixelFrame theme={theme} background={true} style={styles.frame}>
                    <TextInput
                        style={styles.input}
                        value={location}
                        onChangeText={setLocation}
                        placeholder="Tu ubicación"
                        placeholderTextColor={COLORS.shadow}
                    />
                </PixelFrame>
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Email</Text>
                <PixelFrame theme={theme} background={true} style={styles.frame}>
                    <TextInput
                        style={styles.input}
                        value={email}
                        onChangeText={setEmail}
                        placeholder="tu@email.com"
                        placeholderTextColor={COLORS.shadow}
                        keyboardType="email-address"
                        autoCapitalize="none"
                    />
                </PixelFrame>
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Contraseña</Text>
                <PixelFrame theme={theme} background={true} style={styles.frame}>
                    <TouchableOpacity
                        style={styles.passwordButton}
                        onPress={() => setChangePasswordVisible(true)}
                    >
                        <Text style={styles.passwordText}>••••••••</Text>
                        <Ionicons name="chevron-forward" size={20} color={COLORS.mainText} />
                    </TouchableOpacity>
                </PixelFrame>
            </View>

            <View style={styles.pixelButton}>
                <PixelButton
                    theme={theme}
                    text="GUARDAR CAMBIOS"
                    size={"l"}
                    onPress={handleSave}
                />
            </View>

            <View style={styles.divider} />

            <TouchableOpacity 
                style={styles.deleteButton} 
                onPress={() => setDeleteAccountVisible(true)}
            >
                <Text style={styles.deleteButtonText}>ELIMINAR CUENTA</Text>
            </TouchableOpacity>

            <ChangePasswordModal
                visible={changePasswordVisible}
                onClose={() => setChangePasswordVisible(false)}
            />

            <DeleteAccountModal
                visible={deleteAccountVisible}
                onClose={() => setDeleteAccountVisible(false)}
                onSuccess={onLogout}
            />
                        <AppAlert
                            visible={appAlertVisible}
                            title={appAlertTitle}
                            message={appAlertMessage}
                            onClose={() => setAppAlertVisible(false)}
                        />
        </View>
    );
};

export default AccountSettings;

const styles = StyleSheet.create({
    frame: {
        marginTop: SPACING.sm,
        marginBottom: SPACING.sm,
    },
    detailText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        padding: SPACING.md,
    },
    accountContainer: {
        padding: SPACING.md,
    },
    fieldContainer: {
        marginBottom: SPACING.lg,
    },
    label: {
        fontSize: FONT_SIZE.Regular3,
        fontFamily: FONT_FAMILY.boldText,
        color: COLORS.mainText,
        marginBottom: SPACING.xs,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    input: {
        padding: SPACING.sm,
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
    },
    passwordButton: {
        padding: SPACING.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    passwordText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        fontWeight: 'bold',
        color: COLORS.mainText,
        letterSpacing: 4,
    },
    pixelButton: {
        alignItems: 'center',
        marginTop: SPACING.md,
    },
    deleteButton: {
        backgroundColor: 'transparent',
        padding: SPACING.md,
        alignItems: 'center',
        borderWidth: 4,
        borderColor: COLORS.alert,
    },
    deleteButtonText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.boldText,
        color: COLORS.alert,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.shadow,
        marginVertical: SPACING.xxl,
    },
});
