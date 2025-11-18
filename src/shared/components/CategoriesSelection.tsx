import React from 'react';
import { View, TouchableOpacity, Text, Image, StyleSheet } from 'react-native';
import { PixelFrame } from '../../styles/PixelFrame';
import { useTheme } from '../../features/pet/hooks/useTheme';
import { SPACING, FONT_SIZE, FONT_FAMILY, COLORS } from '../../styles/theme';

const INTEREST_OPTIONS = ['Social', 'Gastronomia', 'Deporte', 'Naturaleza', 'Entretenimiento'];

const INTEREST_IMAGES: Record<string, any> = {
    'social': require('../../../assets/pixel-arts/categories/social.png'),
    'deporte': require('../../../assets/pixel-arts/categories/deporte.png'),
    'naturaleza': require('../../../assets/pixel-arts/categories/naturaleza.png'),
    'gastronomia': require('../../../assets/pixel-arts/categories/gastronomia.png'),
    'entretenimiento': require('../../../assets/pixel-arts/categories/entretenimiento.png'),
};

type CategoriesSelectionProps = {
    selectedInterests: string[];
    onToggleInterest: (interest: string) => void;
};

export const CategoriesSelection: React.FC<CategoriesSelectionProps> = ({
    selectedInterests,
    onToggleInterest,
}) => {
    const theme = useTheme();
    
    return (
        <View style={styles.interestsContainer}>
            {INTEREST_OPTIONS.map((interest) => (
                <TouchableOpacity
                    key={interest}
                    onPress={() => onToggleInterest(interest)}>
                    <PixelFrame 
                        theme={theme}
                        background={selectedInterests.includes(interest)}>
                        <View style={styles.interestContainer}>
                            <Image 
                                source={INTEREST_IMAGES[interest.toLowerCase()]} 
                                style={styles.interestImage}
                            />
                            <Text style={styles.interestText}>{interest.toUpperCase()}</Text>
                        </View>
                    </PixelFrame>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    interestsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SPACING.sm,
    },
    interestContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingLeft: SPACING.xs,
        paddingRight: SPACING.xs,
    },
    interestImage: {
        width: 25,
        height: 25,
        resizeMode: 'contain',
    },
    interestText: {
        fontSize: FONT_SIZE.ButtonPixel,
        fontFamily: FONT_FAMILY.titles,
        color: COLORS.text,
        marginLeft: SPACING.sm,
        textAlignVertical: 'center',
    },
});
