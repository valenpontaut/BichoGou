import { View, StyleSheet, Text, BackHandler, TouchableOpacity, ScrollView } from "react-native";
import Modal from "react-native-modal";
import { useState, useEffect,  } from "react";
import { COLORS, SPACING, FONT_FAMILY, FONT_SIZE } from "../styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../features/pet/hooks/useTheme";
import { PixelFrame } from "../styles/PixelFrame";

import { PreferencesSettings } from "../shared/components/settings/PreferencesSettings";
import { AccountSettings } from "../shared/components/settings/AccountSettings";
import { NotificationSettings } from "../shared/components/settings/NotificationSettings";
import { HostRoleSettings } from "../shared/components/settings/RoleSettings";

type SettingsProps = { 
    onBack: () => void; 
    visible: boolean;
    showPreferences?: boolean;
    onLogout?: () => void;
};

export const Settings: React.FC<SettingsProps> = ({ onBack, visible, showPreferences, onLogout }) => {
    const [preferencesVisible, setPreferencesVisible] = useState(false);
    const [profileVisible, setProfileVisible] = useState(false);
    const [notificationsVisible, setNotificationsVisible] = useState(false);
    const [roleVisible, setRoleVisible] = useState(false);

    useEffect(() => {
        if (!visible) return;
        
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            onBack?.();
            return true;
        });

        return () => subscription.remove();
    }, [visible, onBack]);

    useEffect(() => {
        if(showPreferences) {
            setPreferencesVisible(true);
        }
    }, [showPreferences]);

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
                            title="Notificaciones"
                            onPress={() => setNotificationsVisible(true)}
                        />
                        <SettingOption
                            title="Cuenta"
                            onPress={() => setProfileVisible(true)}
                        />
                        <SettingOption
                            title="Rol de Anfitrión"
                            onPress={() => setRoleVisible(true)}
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

            {/* Modal de Cuenta */}
            <SettingDetailModal
                visible={profileVisible}
                title="CUENTA"
                onClose={() => setProfileVisible(false)}
            >
                <AccountSettings onLogout={onLogout} />
            </SettingDetailModal>

            {/* Modal de Rol */}
            <SettingDetailModal
                visible={roleVisible}
                title="ROL"
                onClose={() => setRoleVisible(false)}
            >
                <HostRoleSettings 
                    visible={roleVisible}
                    onClose={() => setRoleVisible(false)} />
            </SettingDetailModal>
        </>
    );
};

type SettingOptionProps = {
    title: string;
    onPress: () => void;
};

const SettingOption: React.FC<SettingOptionProps> = ({ title, onPress }) => {
    const theme = useTheme();
    return (
        <PixelFrame theme={theme} style={styles.frame}>
            <TouchableOpacity style={styles.option} onPress={onPress}>
                <Text style={styles.optionText}>{title}</Text>
                <Ionicons name="chevron-forward" size={24} color={COLORS.mainText} />
            </TouchableOpacity>
        </PixelFrame>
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.mainBackground,
    },
    header: {
        height: 50,
        marginTop: SPACING.xxl,
        marginBottom: SPACING.lg,
        paddingLeft: SPACING.xxl,
        justifyContent: "center",
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    title: {
        top: SPACING.xs,
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.titles,
        color: COLORS.mainText,
        textAlign: "center",
        flex: 1,
    },
    backBtn: {
        backgroundColor: COLORS.shadow,
        borderRadius: 18,
        padding: 10,
        marginRight: SPACING.md,
    },
    content: {
        flex: 1,
        paddingHorizontal: SPACING.md,
    },
    frame: {
        marginTop: SPACING.sm,
        marginBottom: SPACING.sm,
    },
    option: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: SPACING.md,
    },
    optionText: {
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
        color: COLORS.mainText,
    },
});