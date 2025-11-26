import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from "react-native";
import Modal from "react-native-modal";
import { useState } from "react";
import { COLORS, SPACING, FONT_SIZE, FONT_FAMILY } from "../../../styles/theme";
import { useTheme } from "../../../features/pet/hooks/useTheme";
import { deleteUserAccount } from "../../../services/user";
import { PixelFrame } from "../../../styles/PixelFrame";
import { Ionicons } from "@expo/vector-icons";

type DeleteAccountModalProps = {
    visible: boolean;
    onClose: () => void;
    onSuccess?: () => void;
};

const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ visible, onClose, onSuccess }) => {
    const theme = useTheme();
    const [password, setPassword] = useState('');

    const handleDeleteAccount = async () => {
        if (!password) {
            Alert.alert('Error', 'Por favor ingresa tu contraseña');
            return;
        }

        Alert.alert(
            'Confirmar eliminación',
            '¿Estás completamente seguro? Esta acción no se puede deshacer y se eliminarán todos tus datos permanentemente.',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel'
                },
                {
                    text: 'Eliminar',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteUserAccount(password);
                            setPassword('');
                            onClose();
                            // Redirigir al login después de eliminar
                            if (onSuccess) {
                                onSuccess();
                            }
                        } catch (error: any) {
                            console.error('Error al eliminar cuenta:', error);
                            if (error.code === 'auth/wrong-password') {
                                Alert.alert('Error', 'Contraseña incorrecta');
                            } else if (error.code === 'auth/too-many-requests') {
                                Alert.alert('Error', 'Demasiados intentos. Por favor intenta más tarde');
                            } else {
                                Alert.alert('Error', 'No se pudo eliminar la cuenta. ' + (error.message || ''));
                            }
                        }
                    }
                }
            ]
        );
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
                    <Text style={[styles.label, { textAlign: 'center', color: COLORS.alert, marginBottom: SPACING.md, fontSize: FONT_SIZE.Title2 }]}>
                        ⚠️ Esta acción {'\n'}
                        es irreversible
                    </Text>
                    
                    <Text style={[styles.detailText, { marginBottom: SPACING.md, fontSize: FONT_SIZE.Regular1 }]}>
                        Se eliminarán permanentemente todos los datos de su cuenta.
                    </Text>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Ingresa tu contraseña para confirmar</Text>
                        <PixelFrame theme={theme} background={true} style={styles.frame}>
                            <TextInput
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Tu contraseña"
                                placeholderTextColor={COLORS.shadow}
                                secureTextEntry
                                autoCapitalize="none"
                            />
                        </PixelFrame>
                    </View>

                    <TouchableOpacity
                        style={[styles.saveButton, { backgroundColor: COLORS.alert }]}
                        onPress={handleDeleteAccount}
                    >
                        <Text style={styles.saveButtonText}>ELIMINAR</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

export default DeleteAccountModal;

const styles = StyleSheet.create({
    detailText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        padding: SPACING.md,
    },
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
    saveButton: {
        padding: SPACING.md,
        alignItems: 'center',
        marginTop: SPACING.lg,
    },
    saveButtonText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.titles,
        color: COLORS.mainBackground,
    },
});