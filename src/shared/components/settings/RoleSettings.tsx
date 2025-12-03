import { View, Text, TextInput, Switch, Animated, StyleSheet } from "react-native";
import AppAlert from '../AppAlert';
import { useState, useEffect, useRef } from "react";
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING, THEME_COLORS } from "../../../styles/theme";
import { PixelButton } from "../index";
import { useTheme } from "../../../features/pet/hooks/useTheme";
import { getCurrentUser, updateUser } from "../../../services/user";
import { PixelFrame } from "../../../styles/PixelFrame";
import { Ionicons } from "@expo/vector-icons";
import { HOST_LEVEL_REQUIRED } from "../../../services/user"

export type HostRoleSettingsProps = {
    visible: boolean;
    onClose: () => void;
};

export const HostRoleSettings: React.FC<HostRoleSettingsProps> = ({ visible, onClose }) => {
    const theme = useTheme();
    const [roleEnabled, setRoleEnabled] = useState(false);
    const [canUpdateRole, setCanUpdateRole] = useState(true);
    const [loading, setLoading] = useState(true);
    const [hasChanges, setHasChanges] = useState(false);
    const [initialValues, setInitialValues] = useState<{ 
        roleEnabled: boolean, dni?: string, phoneNumber?: string }>({ roleEnabled: false });
    const animValue = useRef(new Animated.Value(0)).current;

    const [userDNI, setDNI] = useState("");
    const [userPhoneNumber, setPhoneNumber] = useState("");
    const [appAlertVisible, setAppAlertVisible] = useState(false);
    const [appAlertTitle, setAppAlertTitle] = useState('');
    const [appAlertMessage, setAppAlertMessage] = useState('');

    useEffect(() => {
        if (visible) {
            loadUserData();
        }
    }, [visible]);

    useEffect(() => {
        const changed = roleEnabled !== initialValues.roleEnabled || userDNI !== initialValues.dni || userPhoneNumber !== initialValues.phoneNumber;
        setHasChanges(changed);
    }, [roleEnabled, userDNI, userPhoneNumber, initialValues]);

    useEffect(() => {
        if (roleEnabled) {
            // expand
            Animated.timing(animValue, {
                toValue: 1,
                duration: 300,
                useNativeDriver: false,
            }).start();
        } else {
            // collapse
            Animated.timing(animValue, {
                toValue: 0,
                duration: 300,
                useNativeDriver: false,
            }).start();
        }
    }, [roleEnabled]);

    const loadUserData = async () => {
        try {
            const user = await getCurrentUser();
            if (user) {
                setCanUpdateRole(user.pet ? user.pet.level >= HOST_LEVEL_REQUIRED ? true : false : false);
                setRoleEnabled(user.hostRole.enabled);
                setDNI(user.hostRole.dni || "");
                setPhoneNumber(user.hostRole.phoneNumber || "");

                setInitialValues({ 
                    roleEnabled: roleEnabled, 
                    dni: userDNI,
                    phoneNumber: userPhoneNumber,
                 });
            }
        } catch (error) {
            console.error('Error al cargar datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveRoleSettings = async () => {
        const { auth } = require("../../../lib/firebase");

        if(roleEnabled && (userDNI.trim() === "" || userPhoneNumber.trim() === "")) {
            setAppAlertTitle('Error');
            setAppAlertMessage('Por favor completa todos los campos para ser anfitrión.');
            setAppAlertVisible(true);
            return;
        }

        const authUser = auth.currentUser;
        if (!authUser) return;
        try {
            if(roleEnabled ) {
                await updateUser(authUser.uid, { hostRole: { enabled: roleEnabled, dni: userDNI, phoneNumber: userPhoneNumber } });
                setInitialValues({ roleEnabled, dni: userDNI, phoneNumber: userPhoneNumber });
            } else {
                await updateUser(authUser.uid, { hostRole: { enabled: roleEnabled } });
                setInitialValues({ roleEnabled, dni: "", phoneNumber: "" });
            }
            setHasChanges(false);
            setAppAlertTitle('Éxito');
            setAppAlertMessage('Cambios guardados correctamente');
            setAppAlertVisible(true);
        } catch (error) {
            console.error('Error al guardar cambios:', error);
            setAppAlertTitle('Error');
            setAppAlertMessage('No se pudieron guardar los cambios realizados');
            setAppAlertVisible(true);
        }
    };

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

    if (loading) {
        return <Text style={styles.loading}>Cargando...</Text>;
    }

    if (!canUpdateRole) {
        return (
            <View>
                <PixelFrame theme={theme} style={styles.frame}>
                    
                    <Ionicons name="lock-closed" size={48} color={THEME_COLORS[theme].primary} style={styles.lock} />
                    <Text style={styles.info}>
                        Aun no tienes el nivel necesario para ser anfitrión.
                    </Text>
                    <Text style={styles.info}>
                        Sigue disfrutando las experiencas y vuelve cuando estés listo.
                    </Text>
                </PixelFrame>
            </View>
        );
    }

    return (
        <View>
            <PixelFrame theme={theme} style={{ marginVertical: 8 }}>
                <View style={styles.option}>
                    <Text style={styles.toggleLabel}>Anfitrión</Text>
                    <Switch
                        value={roleEnabled}
                        onValueChange={setRoleEnabled}
                        trackColor={{ false: COLORS.shadow, true: COLORS.text }}
                        thumbColor={COLORS.mainBackground}
                    />
                </View>
            </PixelFrame>

            <View style={{minHeight: 200}}>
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
                    <Text style={styles.title}>Datos requeridos:</Text>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.inputLabel}>Documento de identidad</Text>
                        <PixelFrame theme={theme} background={true} style={styles.frame}>
                            <TextInput
                                style={styles.input}
                                value={userDNI}
                                onChangeText={setDNI}
                                placeholder="Número de DNI o pasaporte"
                                placeholderTextColor={COLORS.shadow}
                            />
                        </PixelFrame>
                    </View>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.inputLabel}>Número de teléfono</Text>
                        <PixelFrame theme={theme} background={true} style={styles.frame}>
                            <TextInput
                                style={styles.input}
                                value={userPhoneNumber}
                                onChangeText={setPhoneNumber}
                                placeholder="Tu número de teléfono"
                                placeholderTextColor={COLORS.shadow}
                            />
                        </PixelFrame>
                    </View>
                </Animated.View>
            </View>
            <View style={styles.pixelButton}>
                <PixelButton
                    theme={theme}
                    text="GUARDAR CAMBIOS"
                    size={"l"}
                    onPress={saveRoleSettings}
                    disabled={!hasChanges}
                />
            </View>
            <AppAlert
                visible={appAlertVisible}
                title={appAlertTitle}
                message={appAlertMessage}
                onClose={() => setAppAlertVisible(false)}
            />
        </View>
    );
};

export default HostRoleSettings;

const styles = StyleSheet.create({
    
    pixelButton: {
        alignItems: 'center',
        marginTop: SPACING.xl * 2,
    },
    option: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingLeft: SPACING.sm 
    },
    toggleLabel: {
        color: COLORS.text,
        fontSize: FONT_SIZE.Regular1,
        fontFamily: FONT_FAMILY.boldText,
    },
    divider: {
        height: 1,
        backgroundColor: COLORS.shadow,
        marginVertical: SPACING.lg,
    },
    title: {
        color: COLORS.text,
        fontSize: FONT_SIZE.Regular1,
        fontFamily: FONT_FAMILY.boldText,
        marginBottom: SPACING.md,
    },
    loading: { 
        textAlign: 'center', 
        marginTop: SPACING.xxl * 3, 
        color: COLORS.mainText, 
        fontFamily: FONT_FAMILY.titles, 
        fontSize: FONT_SIZE.Regular1 
    },
    dropdownContainer: {
        overflow: 'hidden',
        margin: SPACING.sm,
    },
    frame: { 
        marginTop: SPACING.md,
    },
    info: {
        color: COLORS.greyText,
        fontFamily: FONT_FAMILY.boldText,
        fontSize: FONT_SIZE.Regular1,
        textAlign: 'center',
        padding: SPACING.md,
    },
    lock: { 
        alignSelf: 'center', 
        margin: SPACING.md, 
    },
    fieldContainer: {
        marginBottom: SPACING.lg,
    },
    inputLabel: {
        fontSize: FONT_SIZE.Regular3,
        fontFamily: FONT_FAMILY.boldText,
        color: COLORS.mainText,
        marginTop: SPACING.lg,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    input: {
        padding: SPACING.sm,
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
    },
});