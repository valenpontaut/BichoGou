import { View, StyleSheet, Text, Button, BackHandler, TouchableOpacity, ScrollView, TextInput, Alert, Switch, Animated } from "react-native";
import Modal from "react-native-modal";
import Slider from "@react-native-community/slider";
import { useState, useEffect, useRef } from "react";
import { COLORS, SPACING, FONT_FAMILY, FONT_SIZE } from "../styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { getCurrentUser, updateUser, updateUserEmail, changePassword, deleteUserAccount } from "../services/user";
import { auth } from "../lib/firebase";

type SettingsProps = { 
    onBack: () => void; 
    visible: boolean;
    onLogout?: () => void;
};

export const Settings: React.FC<SettingsProps> = ({ onBack, visible, onLogout }) => {
    const [preferencesVisible, setPreferencesVisible] = useState(false);
    const [profileVisible, setProfileVisible] = useState(false);
    const [notificationsVisible, setNotificationsVisible] = useState(false);

    useEffect(() => {
        if (!visible) return;
        
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            onBack?.();
            return true;
        });

        return () => subscription.remove();
    }, [visible, onBack]);

    return (
        <>
            <Modal isVisible={visible} 
                animationIn="slideInUp" 
                animationOut="slideOutDown"
                backdropColor={COLORS.mainBackground}
                backdropOpacity={1}
                coverScreen={true}
                style={{ margin: 0 }}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <View style={styles.row}>
                            <Text style={styles.title}>SETTINGS</Text>
                            <TouchableOpacity
                                onPress={onBack}
                                style={styles.backBtn}
                                hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                                accessibilityLabel="Cerrar"
                                accessibilityRole="button"
                            >
                                <Ionicons name="close" size={24} color={COLORS.mainText} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <ScrollView style={styles.content}>
                        <SettingOption
                            title="Preferencias"
                            onPress={() => setPreferencesVisible(true)}
                        />
                        <SettingOption
                            title="Cuenta"
                            onPress={() => setProfileVisible(true)}
                        />
                        <SettingOption
                            title="Notificaciones"
                            onPress={() => setNotificationsVisible(true)}
                        />
                    </ScrollView>
                </View>
            </Modal>

            {/* Modal de Preferencias */}
            <SettingDetailModal
                visible={preferencesVisible}
                title="PREFERENCIAS"
                onClose={() => setPreferencesVisible(false)}
            >
                <PreferencesSettings 
                    visible={preferencesVisible}
                    onClose={() => setPreferencesVisible(false)}
                />
            </SettingDetailModal>

            {/* Modal de Cuenta */}
            <SettingDetailModal
                visible={profileVisible}
                title="CUENTA"
                onClose={() => setProfileVisible(false)}
            >
                <AccountSettings onLogout={onLogout} />
            </SettingDetailModal>

            {/* Modal de Notificaciones */}
            <SettingDetailModal
                visible={notificationsVisible}
                title="NOTIFICACIONES"
                onClose={() => setNotificationsVisible(false)}
            >
                <NotificationSettings 
                    visible={notificationsVisible}
                    onClose={() => setNotificationsVisible(false)}
                />
            </SettingDetailModal>
        </>
    );
};

type SettingOptionProps = {
    title: string;
    onPress: () => void;
};

const SettingOption: React.FC<SettingOptionProps> = ({ title, onPress }) => {
    return (
        <TouchableOpacity style={styles.option} onPress={onPress}>
            <Text style={styles.optionText}>{title}</Text>
            <Ionicons name="chevron-forward" size={24} color={COLORS.mainText} />
        </TouchableOpacity>
    );
};

type SettingDetailModalProps = {
    visible: boolean;
    title: string;
    onClose: () => void;
    children: React.ReactNode;
};

const SettingDetailModal: React.FC<SettingDetailModalProps> = ({ visible, title, onClose, children }) => {
    useEffect(() => {
        if (!visible) return;
        
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            onClose();
            return true;
        });

        return () => subscription.remove();
    }, [visible, onClose]);

    return (
        <Modal 
            isVisible={visible} 
            animationIn="slideInLeft" 
            animationOut="slideOutLeft" 
            backdropColor={COLORS.mainBackground}
            backdropOpacity={1}
            coverScreen={true}
            onBackdropPress={onClose}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <View style={styles.row}>
                        <TouchableOpacity
                            onPress={onClose}
                            style={styles.backBtn}
                            hitSlop={{ top: 12, right: 12, bottom: 12, left: 12 }}
                            accessibilityLabel="Volver"
                            accessibilityRole="button"
                        >
                            <Ionicons name="arrow-back" size={24} color={COLORS.mainText} />
                        </TouchableOpacity>
                        <Text style={styles.title}>{title}</Text>
                    </View>
                </View>
                <ScrollView style={styles.content}>
                    {children}
                </ScrollView>
            </View>
        </Modal>
    );
};

type PreferencesSettingsProps = {
    visible: boolean;
    onClose: () => void;
};

const PreferencesSettings: React.FC<PreferencesSettingsProps> = ({ visible, onClose }) => {
    const INTEREST_OPTIONS = ['Gastronomía', 'Deporte', 'Entretenimiento', 'Social', 'Naturaleza'];
    const MIN_DISTANCE = 5;
    const MAX_DISTANCE = 50;

    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
    const [maxDistance, setMaxDistance] = useState(25);
    const [loading, setLoading] = useState(true);
    const [hasChanges, setHasChanges] = useState(false);
    const [initialValues, setInitialValues] = useState({
        interests: [] as string[],
        maxDistance: 25,
    });

    useEffect(() => {
        if (visible) {
            loadUserData();
        }
    }, [visible]);

    useEffect(() => {
        // Guardar cambios cuando se cierra el modal
        if (!visible && hasChanges) {
            savePreferences();
        }
    }, [visible, hasChanges]);

    useEffect(() => {
        // Detectar si hubo cambios
        const interestsChanged = JSON.stringify(selectedInterests.sort()) !== JSON.stringify(initialValues.interests.sort());
        const distanceChanged = maxDistance !== initialValues.maxDistance;
        
        setHasChanges(interestsChanged || distanceChanged);
    }, [selectedInterests, maxDistance, initialValues]);

    const loadUserData = async () => {
        try {
            const user = await getCurrentUser();
            
            if (user?.preferences) {
                setSelectedInterests(user.preferences.interests || []);
                setMaxDistance(user.preferences.maxDistance || 25);
                
                setInitialValues({
                    interests: user.preferences.interests || [],
                    maxDistance: user.preferences.maxDistance || 25,
                });
            }
        } catch (error) {
            console.error('Error al cargar datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const savePreferences = async () => {
        const authUser = auth.currentUser;
        if (!authUser) return;

        try {
            await updateUser(authUser.uid, {
                preferences: {
                    interests: selectedInterests,
                    maxDistance,
                },
            });
        } catch (error) {
            console.error('Error al guardar preferencias:', error);
        }
    };

    const toggleInterest = (interest: string) => {
        setSelectedInterests(prev => {
            if (prev.includes(interest)) {
                return prev.filter(i => i !== interest);
            } else {
                return [...prev, interest];
            }
        });
    };

    if (loading) {
        return <Text style={styles.detailText}>Cargando...</Text>;
    }

    return (
        <View style={styles.preferencesContainer}>
            <View style={styles.sectionContainer}>
                <Text style={styles.sectionLabel}>INTERESES</Text>
                <View style={styles.interestsContainer}>
                    {INTEREST_OPTIONS.map((interest) => (
                        <TouchableOpacity
                            key={interest}
                            style={[
                                styles.interestButton,
                                selectedInterests.includes(interest) && styles.interestButtonActive
                            ]}
                            onPress={() => toggleInterest(interest)}
                        >
                            <Text style={[
                                styles.interestButtonText,
                                selectedInterests.includes(interest) && styles.interestButtonTextActive
                            ]}>
                                {interest}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            <View style={styles.sectionContainer}>
                <Text style={styles.sectionLabel}>DISTANCIA MÁXIMA: {maxDistance} KM</Text>
                <View style={styles.sliderContainer}>
                    <Text style={styles.sliderLabel}>{MIN_DISTANCE} km</Text>
                    <Slider
                        style={styles.slider}
                        minimumValue={MIN_DISTANCE}
                        maximumValue={MAX_DISTANCE}
                        step={1}
                        value={maxDistance}
                        onValueChange={setMaxDistance}
                        minimumTrackTintColor={COLORS.mainText}
                        maximumTrackTintColor={COLORS.greyText}
                        thumbTintColor={COLORS.mainText}
                    />
                    <Text style={styles.sliderLabel}>{MAX_DISTANCE} km</Text>
                </View>
            </View>
        </View>
    );
};

type AccountSettingsProps = {
    onLogout?: () => void;
};

const AccountSettings: React.FC<AccountSettingsProps> = ({ onLogout }) => {
    const [name, setName] = useState('');
    const [birthDate, setBirthDate] = useState('');
    const [location, setLocation] = useState('');
    const [email, setEmail] = useState('');
    const [changePasswordVisible, setChangePasswordVisible] = useState(false);
    const [deleteAccountVisible, setDeleteAccountVisible] = useState(false);
    const [loading, setLoading] = useState(true);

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
            Alert.alert('Error', 'No se pudieron cargar los datos del usuario');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        const authUser = auth.currentUser;
        if (!authUser) {
            Alert.alert('Error', 'No hay usuario autenticado');
            return;
        }

        // Validar fecha de nacimiento
        if (birthDate) {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(birthDate)) {
                Alert.alert('Error', 'Formato de fecha inválido. Usa el formato AAAA-MM-DD');
                return;
            }

            const parsedDate = new Date(birthDate);
            if (isNaN(parsedDate.getTime())) {
                Alert.alert('Error', 'La fecha ingresada no es válida');
                return;
            }

            // Validar que la fecha no sea futura
            if (parsedDate > new Date()) {
                Alert.alert('Error', 'La fecha de nacimiento no puede ser futura');
                return;
            }

            // Validar edad mínima (por ejemplo, 13 años)
            const thirteenYearsAgo = new Date();
            thirteenYearsAgo.setFullYear(thirteenYearsAgo.getFullYear() - 13);
            if (parsedDate > thirteenYearsAgo) {
                Alert.alert('Error', 'Debes tener al menos 13 años para usar la aplicación');
                return;
            }
        }

        try {
            // Actualizar datos de Firestore
            const updateData: any = {
                name,
                location,
            };
            
            // Solo incluir birthDate si tiene valor
            if (birthDate) {
                updateData.birthDate = new Date(birthDate);
            }
            
            await updateUser(authUser.uid, updateData);

            // Actualizar email si cambió
            if (email !== authUser.email) {
                await updateUserEmail(email);
            }

            Alert.alert('Éxito', 'Datos actualizados correctamente');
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
            
            Alert.alert('Error', errorMessage);
        }
    };

    if (loading) {
        return <Text style={styles.detailText}>Cargando...</Text>;
    }

    return (
        <View style={styles.accountContainer}>
            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Nombre</Text>
                <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Tu nombre"
                    placeholderTextColor={COLORS.shadow}
                />
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Fecha de nacimiento (opcional)</Text>
                <TextInput
                    style={styles.input}
                    value={birthDate}
                    onChangeText={setBirthDate}
                    placeholder="AAAA-MM-DD"
                    placeholderTextColor={COLORS.shadow}
                />
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Ubicación</Text>
                <TextInput
                    style={styles.input}
                    value={location}
                    onChangeText={setLocation}
                    placeholder="Tu ubicación"
                    placeholderTextColor={COLORS.shadow}
                />
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="tu@email.com"
                    placeholderTextColor={COLORS.shadow}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
            </View>

            <View style={styles.fieldContainer}>
                <Text style={styles.label}>Contraseña</Text>
                <TouchableOpacity
                    style={styles.passwordButton}
                    onPress={() => setChangePasswordVisible(true)}
                >
                    <Text style={styles.passwordText}>••••••••</Text>
                    <Ionicons name="chevron-forward" size={20} color={COLORS.mainText} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>Guardar cambios</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={styles.deleteButton} 
                onPress={() => setDeleteAccountVisible(true)}
            >
                <Text style={styles.deleteButtonText}>Eliminar cuenta</Text>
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
        </View>
    );
};

type ChangePasswordModalProps = {
    visible: boolean;
    onClose: () => void;
};

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ visible, onClose }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Por favor completa todos los campos');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'Las contraseñas nuevas no coinciden');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
            return;
        }

        try {
            await changePassword(currentPassword, newPassword);
            Alert.alert('Éxito', 'Contraseña actualizada correctamente');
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
            
            Alert.alert('Error', errorMessage);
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
                    <Text style={styles.modalTitle}>Cambiar Contraseña</Text>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={24} color={COLORS.mainText} />
                    </TouchableOpacity>
                </View>

                <View style={styles.modalContent}>
                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Contraseña actual</Text>
                        <TextInput
                            style={styles.input}
                            value={currentPassword}
                            onChangeText={setCurrentPassword}
                            placeholder="Tu contraseña actual"
                            placeholderTextColor={COLORS.shadow}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Nueva contraseña</Text>
                        <TextInput
                            style={styles.input}
                            value={newPassword}
                            onChangeText={setNewPassword}
                            placeholder="Nueva contraseña"
                            placeholderTextColor={COLORS.shadow}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Confirmar nueva contraseña</Text>
                        <TextInput
                            style={styles.input}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            placeholder="Confirma tu contraseña"
                            placeholderTextColor={COLORS.shadow}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleChangePassword}
                    >
                        <Text style={styles.saveButtonText}>Cambiar contraseña</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

type DeleteAccountModalProps = {
    visible: boolean;
    onClose: () => void;
    onSuccess?: () => void;
};

const DeleteAccountModal: React.FC<DeleteAccountModalProps> = ({ visible, onClose, onSuccess }) => {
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
                    <Text style={styles.modalTitle}>Eliminar Cuenta</Text>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={24} color={COLORS.mainText} />
                    </TouchableOpacity>
                </View>

                <View style={styles.modalContent}>
                    <Text style={[styles.label, { color: COLORS.alert, marginBottom: SPACING.md }]}>
                        ⚠️ Esta acción es irreversible
                    </Text>
                    
                    <Text style={[styles.detailText, { marginBottom: SPACING.md }]}>
                        Se eliminarán permanentemente:
                        {'\n'}• Tu perfil y datos personales
                        {'\n'}• Tu mascota y su información
                        {'\n'}• Todas tus publicaciones y reviews
                        {'\n'}• Tu historial de actividad
                    </Text>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Ingresa tu contraseña para confirmar</Text>
                        <TextInput
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Tu contraseña"
                            placeholderTextColor={COLORS.shadow}
                            secureTextEntry
                            autoCapitalize="none"
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.saveButton, { backgroundColor: COLORS.alert }]}
                        onPress={handleDeleteAccount}
                    >
                        <Text style={styles.saveButtonText}>Eliminar mi cuenta</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

type NotificationSettingsProps = {
    visible: boolean;
    onClose: () => void;
};

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ visible, onClose }) => {
    const [pushEnabled, setPushEnabled] = useState(false);
    const [reviewsEnabled, setReviewsEnabled] = useState(false);
    const [remindersEnabled, setRemindersEnabled] = useState(false);
    const [petNeedsEnabled, setPetNeedsEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [petName, setPetName] = useState('');
    const [hasChanges, setHasChanges] = useState(false);
    const [initialValues, setInitialValues] = useState({
        pushEnabled: false,
        reviewsEnabled: false,
        remindersEnabled: false,
        petNeedsEnabled: false,
    });
    
    const animValue = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            loadUserData();
        }
    }, [visible]);

    useEffect(() => {
        // Guardar cambios cuando se cierra el modal
        if (!visible && hasChanges) {
            saveNotificationSettings();
        }
    }, [visible, hasChanges]);

    useEffect(() => {
        if (pushEnabled) {
            // Animar hacia abajo (expand)
            Animated.timing(animValue, {
                toValue: 1,
                duration: 300,
                useNativeDriver: false,
            }).start();
        } else {
            // Animar hacia arriba (collapse)
            Animated.timing(animValue, {
                toValue: 0,
                duration: 300,
                useNativeDriver: false,
            }).start();
        }
    }, [pushEnabled]);

    useEffect(() => {
        // Detectar si hubo cambios
        const changed = 
            pushEnabled !== initialValues.pushEnabled ||
            reviewsEnabled !== initialValues.reviewsEnabled ||
            remindersEnabled !== initialValues.remindersEnabled ||
            petNeedsEnabled !== initialValues.petNeedsEnabled;
        
        setHasChanges(changed);
    }, [pushEnabled, reviewsEnabled, remindersEnabled, petNeedsEnabled, initialValues]);

    const loadUserData = async () => {
        try {
            const user = await getCurrentUser();
            
            if (user) {
                // Cargar configuración de notificaciones
                const notifications = user.notifications || {
                    enabled: false,
                    reviews: false,
                    reminders: false,
                    petNecesities: false,
                };

                setPushEnabled(notifications.enabled);
                setReviewsEnabled(notifications.reviews);
                setRemindersEnabled(notifications.reminders);
                setPetNeedsEnabled(notifications.petNecesities);

                // Guardar valores iniciales
                setInitialValues({
                    pushEnabled: notifications.enabled,
                    reviewsEnabled: notifications.reviews,
                    remindersEnabled: notifications.reminders,
                    petNeedsEnabled: notifications.petNecesities,
                });

                // Cargar nombre de la mascota
                if (user.pet?.petName) {
                    setPetName(user.pet.petName);
                }
            }
        } catch (error) {
            console.error('Error al cargar datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveNotificationSettings = async () => {
        const authUser = auth.currentUser;
        if (!authUser) return;

        try {
            await updateUser(authUser.uid, {
                notifications: {
                    enabled: pushEnabled,
                    reviews: reviewsEnabled,
                    reminders: remindersEnabled,
                    petNecesities: petNeedsEnabled,
                },
            });
        } catch (error) {
            console.error('Error al guardar notificaciones:', error);
        }
    };

    const handlePushToggle = (value: boolean) => {
        setPushEnabled(value);
        if (!value) {
            // Si se desactivan las notificaciones push, desactivar todas
            setReviewsEnabled(false);
            setRemindersEnabled(false);
            setPetNeedsEnabled(false);
        }
    };

    const NotificationToggle = ({ 
        label, 
        value, 
        onValueChange, 
        disabled = false 
    }: { 
        label: string; 
        value: boolean; 
        onValueChange: (value: boolean) => void;
        disabled?: boolean;
    }) => (
        <View style={[styles.toggleContainer, disabled && styles.toggleDisabled]}>
            <Text style={[styles.toggleLabel, disabled && styles.toggleLabelDisabled]}>
                {label}
            </Text>
            <Switch
                value={value}
                onValueChange={onValueChange}
                disabled={disabled}
                trackColor={{ 
                    false: COLORS.shadow, 
                    true: COLORS.mainText 
                }}
                thumbColor={value ? COLORS.mainBackground : COLORS.secondaryBackground}
            />
        </View>
    );

    if (loading) {
        return <Text style={styles.detailText}>Cargando...</Text>;
    }

    const translateY = animValue.interpolate({
        inputRange: [0, 1],
        outputRange: [-20, 0],
    });

    const opacity = animValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
    });

    const scaleY = animValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
    });

    return (
        <View style={styles.notificationContainer}>
            <View style={styles.notificationSection}>
                <NotificationToggle
                    label="Notificaciones Push"
                    value={pushEnabled}
                    onValueChange={handlePushToggle}
                />
            </View>

            <Animated.View 
                style={[
                    styles.dropdownContainer,
                    {
                        opacity,
                        transform: [{ translateY }, { scaleY }],
                    }
                ]}
            >
                <View style={styles.divider} />
                
                <View style={styles.notificationSection}>
                    <NotificationToggle
                        label="Nuevas reviews"
                        value={reviewsEnabled}
                        onValueChange={setReviewsEnabled}
                    />
                    
                    <NotificationToggle
                        label="Recordatorios"
                        value={remindersEnabled}
                        onValueChange={setRemindersEnabled}
                    />
                    
                    <NotificationToggle
                        label={`Necesidades de ${petName || 'tu mascota'}`}
                        value={petNeedsEnabled}
                        onValueChange={setPetNeedsEnabled}
                    />
                </View>
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.mainBackground,
    },
    header: {
        height: 50,
        marginTop: SPACING.sm,
        marginBottom: SPACING.lg,
        justifyContent: "center",
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    title: {
        top: SPACING.xs,
        fontSize: FONT_SIZE.Regular1,
        fontFamily: FONT_FAMILY.titles,
        color: COLORS.mainText,
        textAlign: "center",
        flex: 1,
    },
    backBtn: {
        backgroundColor: COLORS.shadow,
        borderRadius: 18,
        padding: 10,
    },
    content: {
        flex: 1,
        paddingHorizontal: SPACING.md,
    },
    option: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: SPACING.lg,
        paddingHorizontal: SPACING.md,
        backgroundColor: COLORS.secondaryBackground,
        borderRadius: 12,
        marginBottom: SPACING.md,
    },
    optionText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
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
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        marginBottom: SPACING.xs,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    input: {
        backgroundColor: COLORS.secondaryBackground,
        borderRadius: 8,
        padding: SPACING.md,
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        borderWidth: 1,
        borderColor: COLORS.shadow,
    },
    passwordButton: {
        backgroundColor: COLORS.secondaryBackground,
        borderRadius: 8,
        padding: SPACING.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: COLORS.shadow,
    },
    passwordText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        letterSpacing: 4,
    },
    saveButton: {
        backgroundColor: COLORS.mainText,
        borderRadius: 8,
        padding: SPACING.md,
        alignItems: 'center',
        marginTop: SPACING.lg,
    },
    saveButtonText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainBackground,
        fontWeight: 'bold',
    },
    deleteButton: {
        backgroundColor: 'transparent',
        borderRadius: 8,
        padding: SPACING.md,
        alignItems: 'center',
        marginTop: SPACING.xl,
        borderWidth: 2,
        borderColor: COLORS.alert,
    },
    deleteButtonText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.alert,
        fontWeight: 'bold',
    },
    modalContainer: {
        backgroundColor: COLORS.mainBackground,
        borderRadius: 12,
        padding: SPACING.lg,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    modalTitle: {
        fontSize: FONT_SIZE.Regular1,
        fontFamily: FONT_FAMILY.titles,
        color: COLORS.mainText,
    },
    modalContent: {
        gap: SPACING.md,
    },
    notificationContainer: {
        padding: SPACING.md,
    },
    notificationSection: {
        gap: SPACING.md,
    },
    sectionTitle: {
        fontSize: FONT_SIZE.Regular3,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: SPACING.xs,
        marginTop: SPACING.sm,
    },
    toggleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        paddingHorizontal: SPACING.md,
        backgroundColor: COLORS.secondaryBackground,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.shadow,
    },
    toggleDisabled: {
        opacity: 0.5,
    },
    toggleLabel: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        flex: 1,
    },
    toggleLabelDisabled: {
        color: COLORS.shadow,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.shadow,
        marginVertical: SPACING.lg,
    },
    dropdownContainer: {
        overflow: 'hidden',
    },
    preferencesContainer: {
        padding: SPACING.md,
    },
    sectionContainer: {
        marginBottom: SPACING.xl,
    },
    sectionLabel: {
        fontSize: FONT_SIZE.Regular3,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
        marginBottom: SPACING.md,
        textTransform: 'uppercase',
        letterSpacing: 1,
        fontWeight: 'bold',
    },
    interestsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
    },
    interestButton: {
        paddingVertical: SPACING.sm,
        paddingHorizontal: SPACING.md,
        borderRadius: 20,
        backgroundColor: COLORS.secondaryBackground,
        borderWidth: 2,
        borderColor: COLORS.shadow,
    },
    interestButtonActive: {
        backgroundColor: COLORS.mainText,
        borderColor: COLORS.mainText,
    },
    interestButtonText: {
        fontSize: FONT_SIZE.Regular3,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
    },
    interestButtonTextActive: {
        color: COLORS.mainBackground,
        fontWeight: 'bold',
    },
    sliderContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    sliderLabel: {
        fontSize: FONT_SIZE.Regular3,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.shadow,
    },
    slider: {
        flex: 1,
        height: 40,
    },
});