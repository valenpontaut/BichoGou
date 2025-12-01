import { View, Text, StyleSheet } from "react-native";
import AppAlert from '../AppAlert';
import Slider from "@react-native-community/slider";
import { useState, useEffect } from "react";
import { COLORS, FONT_FAMILY, FONT_SIZE, SPACING } from "../../../styles/theme";
import { PixelButton, CategoriesSelection } from "../index";
import { useTheme } from "../../../features/pet/hooks/useTheme";
import { getCurrentUser, updateUser } from "../../../services/user";

export type PreferencesSettingsProps = {
    visible: boolean;
    onClose: () => void;
};

export const PreferencesSettings: React.FC<PreferencesSettingsProps> = ({ visible, onClose }) => {
    const theme = useTheme();
    const [appAlertVisible, setAppAlertVisible] = useState(false);
    const [appAlertTitle, setAppAlertTitle] = useState('');
    const [appAlertMessage, setAppAlertMessage] = useState('');
    const MIN_DISTANCE = 5;
    const MAX_DISTANCE = 50;
    const DEFAULT_DISTANCE = MAX_DISTANCE / 2;

    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
    const [maxDistance, setMaxDistance] = useState(DEFAULT_DISTANCE);
    const [loading, setLoading] = useState(true);
    const [hasChanges, setHasChanges] = useState(false);
    const [initialValues, setInitialValues] = useState({
        interests: [] as string[],
        maxDistance: DEFAULT_DISTANCE,
    });

    useEffect(() => {
        if (visible) {
            loadUserData();
        }
    }, [visible]);

    useEffect(() => {
        const interestsChanged = JSON.stringify(selectedInterests.sort()) !== JSON.stringify(initialValues.interests.sort());
        const distanceChanged = maxDistance !== initialValues.maxDistance;
        setHasChanges(interestsChanged || distanceChanged);
    }, [selectedInterests, maxDistance, initialValues]);

    const loadUserData = async () => {
        try {
            const user = await getCurrentUser();
            if (user?.preferences) {
                setSelectedInterests(user.preferences.interests || []);
                setMaxDistance(user.preferences.maxDistance || DEFAULT_DISTANCE);
                setInitialValues({
                    interests: user.preferences.interests || [],
                    maxDistance: user.preferences.maxDistance || DEFAULT_DISTANCE,
                });
            }
        } catch (error) {
            console.error('Error al cargar datos:', error);
        } finally {
            setLoading(false);
        }
    };

    const savePreferences = async () => {
        // auth import must be handled in parent or here
        // import { auth } from "../../lib/firebase";
        const { auth } = require("../../../lib/firebase");
        const authUser = auth.currentUser;
        if (!authUser) return;
        try {
            await updateUser(authUser.uid, {
                preferences: {
                    interests: selectedInterests,
                    maxDistance,
                },
            });
            setInitialValues({
                interests: selectedInterests,
                maxDistance,
            });
            setHasChanges(false);
            setAppAlertTitle('Éxito');
            setAppAlertMessage('Preferencias guardadas correctamente');
            setAppAlertVisible(true);
        } catch (error) {
            console.error('Error al guardar preferencias:', error);
            setAppAlertTitle('Error');
            setAppAlertMessage('No se pudieron guardar las preferencias');
            setAppAlertVisible(true);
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
        return <Text style={{ color: COLORS.mainText, padding: 16 }}>Cargando...</Text>;
    }

    return (
        <View>
            <View>
                <Text style={styles.title}>INTERESES</Text>
                <CategoriesSelection
                    selectedInterests={selectedInterests}
                    onToggleInterest={toggleInterest}
                />
            </View>
            <View style={styles.divider} />
            <View>
                <Text style={styles.title}>DISTANCIA MÁXIMA: {maxDistance} KM</Text>
                
                <Slider
                    style={{ flex: 1, height: 40, marginHorizontal: SPACING.md }}
                    minimumValue={MIN_DISTANCE}
                    maximumValue={MAX_DISTANCE}
                    step={1}
                    value={maxDistance}
                    onValueChange={setMaxDistance}
                    minimumTrackTintColor={COLORS.mainText}
                    maximumTrackTintColor={COLORS.greyText}
                    thumbTintColor={COLORS.mainText}
                />
                <View style={styles.distancesRow}>
                    <Text style={styles.distance}>{MIN_DISTANCE} km</Text>
                    <Text style={styles.distance}>{MAX_DISTANCE} km</Text>
                </View>
            </View>
            <View style={styles.button}>
                <PixelButton
                    theme={theme}
                    text="GUARDAR CAMBIOS"
                    size={"l"}
                    onPress={savePreferences}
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

const styles = StyleSheet.create({
    title: {
        margin: SPACING.xl, 
        marginTop: SPACING.xs,
        color: COLORS.mainText, 
        fontFamily: FONT_FAMILY.boldText, 
        fontSize: FONT_SIZE.Regular2
    },
    divider: {
        marginVertical: SPACING.lg,
    },
    button: {
        alignItems: 'center', 
        marginTop: SPACING.xl*2,
    },
    distancesRow: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        marginHorizontal: SPACING.md },
    distance: {
        color: COLORS.shadow,
        fontSize: FONT_SIZE.Regular2,
        fontFamily: FONT_FAMILY.highlightedText,
    }
});