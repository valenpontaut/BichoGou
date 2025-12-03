import { View, Text, Switch, Animated, StyleSheet } from "react-native";
import AppAlert from '../AppAlert';
import { useState, useEffect, useRef } from "react";
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from "../../../styles/theme";
import { PixelButton } from "../index";
import { useTheme } from "../../../features/pet/hooks/useTheme";
import { getCurrentUser, updateUser } from "../../../services/user";
import { PixelFrame } from "../../../styles/PixelFrame";

export type NotificationSettingsProps = {
    visible: boolean;
    onClose: () => void;
};

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({ visible, onClose }) => {
    const theme = useTheme();
    const [appAlertVisible, setAppAlertVisible] = useState(false);
    const [appAlertTitle, setAppAlertTitle] = useState('');
    const [appAlertMessage, setAppAlertMessage] = useState('');
    const [reviewsEnabled, setReviewsEnabled] = useState(false);
    const [remindersEnabled, setRemindersEnabled] = useState(false);
    const [petNeedsEnabled, setPetNeedsEnabled] = useState(false);
    const [recommendationsEnabled, setRecommendationsEnabled] = useState(false);
    const [loading, setLoading] = useState(true);
    const [petName, setPetName] = useState('');
    const [hasChanges, setHasChanges] = useState(false);
    const [initialValues, setInitialValues] = useState({
        reviewsEnabled: false,
        remindersEnabled: false,
        petNeedsEnabled: false,
        recommendationsEnabled: false,
    });

    const [hostEnabled, setHostEnabled] = useState(false);

    useEffect(() => {
        if (visible) {
            loadUserData();
        }
    }, [visible]);

    useEffect(() => {
        const changed = 
            reviewsEnabled !== initialValues.reviewsEnabled ||
            remindersEnabled !== initialValues.remindersEnabled ||
            petNeedsEnabled !== initialValues.petNeedsEnabled ||
            recommendationsEnabled !== initialValues.recommendationsEnabled;
        setHasChanges(changed);
    }, [reviewsEnabled, remindersEnabled, petNeedsEnabled, recommendationsEnabled, initialValues]);

    const loadUserData = async () => {
        try {
            const user = await getCurrentUser();
            if (user) {
                const notifications = user.notifications || {
                    enabled: false,
                    reviews: false,
                    reminders: false,
                    petNecesities: false,
                    inAppRecommendations: false,
                };
                setReviewsEnabled(notifications.reviews);
                setRemindersEnabled(notifications.reminders);
                setPetNeedsEnabled(notifications.petNecesities);
                setRecommendationsEnabled(notifications.inAppRecommendations);
                setInitialValues({
                    reviewsEnabled: notifications.reviews,
                    remindersEnabled: notifications.reminders,
                    petNeedsEnabled: notifications.petNecesities,
                    recommendationsEnabled: notifications.inAppRecommendations,
                });
                setPetName(user.pet ? user.pet.name : 'tu mascota');
                if (user.hostRole.enabled) {
                    setHostEnabled(true);
                }
            }
        } catch (error) {
            console.error('Error al cargar datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveNotificationSettings = async () => {
        const { auth } = require("../../../lib/firebase");
        const authUser = auth.currentUser;
        if (!authUser) return;
        try {
            await updateUser(authUser.uid, {
                notifications: {
                    reviews: reviewsEnabled,
                    reminders: remindersEnabled,
                    petNecesities: petNeedsEnabled,
                    inAppRecommendations: recommendationsEnabled,
                },
            });
            setInitialValues({
                reviewsEnabled,
                remindersEnabled,
                petNeedsEnabled,
                recommendationsEnabled,
            });
            setHasChanges(false);
            setAppAlertTitle('Éxito');
            setAppAlertMessage('Notificaciones guardadas correctamente');
            setAppAlertVisible(true);
        } catch (error) {
            console.error('Error al guardar notificaciones:', error);
            setAppAlertTitle('Error');
            setAppAlertMessage('No se pudieron guardar las notificaciones');
            setAppAlertVisible(true);
        }
    };

    const NotificationToggle = ({ label, value, onValueChange, disabled = false }: { label: string; value: boolean; onValueChange: (value: boolean) => void; disabled?: boolean; }) => (
        <PixelFrame theme={theme} style={{ marginVertical: 8 }}>
            <View style={styles.option}>
                <Text style={styles.label}>{label}</Text>
                <Switch
                    value={value}
                    onValueChange={onValueChange}
                    disabled={disabled}
                    trackColor={{ false: COLORS.shadow, true: COLORS.text }}
                    thumbColor={COLORS.mainBackground}
                />
            </View>
        </PixelFrame>
    );

    if (loading) {
        return <Text style={styles.loading}>Cargando...</Text>;
    }

    return (
        <View>
            <NotificationToggle
                label="Recomendaciones"
                value={recommendationsEnabled}
                onValueChange={setRecommendationsEnabled}
            />
            
            <View style={{minHeight: 200}}>
                        
                <NotificationToggle
                    label="Guardados"
                    value={remindersEnabled}
                    onValueChange={setRemindersEnabled}
                />
                        
                <NotificationToggle
                    label={`Mascota`}
                    value={petNeedsEnabled}
                    onValueChange={setPetNeedsEnabled}
                />

                {hostEnabled && (
                <View>
                    <View style={styles.divider} />
                    <Text style={styles.title}>Anfitrión:</Text>
                    <NotificationToggle
                        label="Nuevas reviews"
                        value={reviewsEnabled}
                        onValueChange={setReviewsEnabled}
                    />
                </View>)}
                    
            </View>

            <View style={styles.pixelButton}>
                <PixelButton
                    theme={theme}
                    text="GUARDAR CAMBIOS"
                    size={"l"}
                    onPress={saveNotificationSettings}
                    disabled={!hasChanges}
                />
            </View>
                <AppAlert visible={appAlertVisible} title={appAlertTitle} message={appAlertMessage} onClose={() => setAppAlertVisible(false)} />
        </View>
    );
};

export default NotificationSettings;

const styles = StyleSheet.create({
    
    pixelButton: {
        alignItems: 'center',
        marginTop: SPACING.xl * 4,
    },
    option: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        paddingLeft: SPACING.sm,
        paddingRight: SPACING.sm,
    },
    label: {
        color: COLORS.text,
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.regularText,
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
});