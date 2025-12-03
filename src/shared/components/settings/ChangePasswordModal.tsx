import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import Modal from "react-native-modal";
import { useState } from "react";
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from "../../../styles/theme";
import { PixelButton } from "../index";
import { useTheme } from "../../../features/pet/hooks/useTheme";
import { changePassword } from "../../../services/user";
import { PixelFrame } from "../../../styles/PixelFrame";
import { Ionicons } from "@expo/vector-icons";
import AppAlert from "../AppAlert";

type ChangePasswordModalProps = {
    visible: boolean;
    onClose: () => void;
};

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ visible, onClose }) => {
    const theme = useTheme();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertTitle, setAlertTitle] = useState('');
    const [alertMessage, setAlertMessage] = useState('');

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            setAlertTitle('Error');
            setAlertMessage('Por favor completa todos los campos');
            setAlertVisible(true);
            return;
        }

        if (newPassword !== confirmPassword) {
            setAlertTitle('Error');
            setAlertMessage('Las contraseñas nuevas no coinciden');
            setAlertVisible(true);
            return;
        }

        if (newPassword.length < 6) {
            setAlertTitle('Error');
            setAlertMessage('La contraseña debe tener al menos 6 caracteres');
            setAlertVisible(true);
            return;
        }

        try {
            await changePassword(currentPassword, newPassword);
            setAlertTitle('Éxito');
            setAlertMessage('Contraseña actualizada correctamente');
            setAlertVisible(true);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            onClose();
        } catch (error: any) {
            console.error('Error al cambiar contraseña:', error);

            // Traducir errores comunes de Firebase
            let errorMessage = 'No se pudo cambiar la contraseña';

            if (error.code === 'auth/wrong-password') {
                errorMessage = 'Contraseña actual incorrecta';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'La contraseña es muy débil';
            } else if (error.code === 'auth/requires-recent-login') {
                errorMessage = 'Por seguridad, debes volver a iniciar sesión';
            } else if (error.code === 'auth/too-many-requests') {
                errorMessage = 'Demasiados intentos. Intenta más tarde';
            } else if (error.message) {
                errorMessage = error.message;
            }

            setAlertTitle('Error');
            setAlertMessage(errorMessage);
            setAlertVisible(true);
        }
    };

    return (
        <Modal
            isVisible={visible}
            onBackdropPress={onClose}
            animationIn="fadeIn"
            animationOut="fadeOut"
        >
            <View style={styles.modalContainer}>
                <View style={styles.modalHeader}>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={30} color={COLORS.mainText} />
                    </TouchableOpacity>
                </View>

                <View style={styles.modalContent}>
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Contraseña actual</Text>
                        <PixelFrame theme={theme} background={true} style={styles.frame}>
                            <TextInput
                                style={styles.input}
                                value={currentPassword}
                                onChangeText={setCurrentPassword}
                                placeholder="Tu contraseña actual"
                                placeholderTextColor={COLORS.shadow}
                                secureTextEntry
                                autoCapitalize="none"
                            />
                        </PixelFrame>
                    </View>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Nueva contraseña</Text>
                        <PixelFrame theme={theme} background={true} style={styles.frame}>
                            <TextInput
                            style={styles.input}
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="Nueva contraseña"
                            placeholderTextColor={COLORS.shadow}
                            secureTextEntry
                            autoCapitalize="none"
                            />
                        </PixelFrame>
                    </View>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Confirmar nueva contraseña</Text>
                        <PixelFrame theme={theme} background={true} style={styles.frame}>
                            <TextInput
                            style={styles.input}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            placeholder="Confirma tu contraseña"
                            placeholderTextColor={COLORS.shadow}
                            secureTextEntry
                            autoCapitalize="none"
                            />
                        </PixelFrame>
                    </View>

                    <View style={styles.pixelButton}>
                        <PixelButton
                            theme={theme}
                            text="GUARDAR CAMBIOS"
                            size={"l"}
                            onPress={handleChangePassword}
                        />
                    </View>
                </View>
            </View>
            <AppAlert
                visible={alertVisible}
                title={alertTitle}
                message={alertMessage}
                onClose={() => setAlertVisible(false)}
            />
        </Modal>
    );
};

export default ChangePasswordModal;

const styles = StyleSheet.create({

    modalContainer: {
        backgroundColor: COLORS.mainBackground,
        borderRadius: 12,
        padding: SPACING.lg,
        maxHeight: '80%',
    },
    modalHeader: {
        alignItems: 'flex-end',
        marginBottom: SPACING.lg,
    },
    modalContent: {
        gap: SPACING.md,
    },
    frame: {
        marginTop: SPACING.sm,
        marginBottom: SPACING.sm,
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
    pixelButton: {
        alignItems: 'center',
        marginTop: SPACING.md,
    },
});
