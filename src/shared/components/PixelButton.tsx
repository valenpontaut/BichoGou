import React, { useState } from 'react';
import { TouchableOpacity, ImageBackground, Text, StyleSheet } from 'react-native';
import { THEME_COLORS, FONT_FAMILY, FONT_SIZE } from '../../styles/theme';
import { ThemeType } from '../../features/pet/hooks/useTheme';

type PixelButtonProps = {
    theme: ThemeType;
    text: string;
    selected?: boolean;
    onPress?: () => void;
    height?: number;
    disabled?: boolean;
};

const BUTTON_IMAGES = {
    frog: [
        { image: require('../../../assets/pixel-arts/buttons/frog-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/frog-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/frog-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/frog-button-480.png'), width: 480, height: 80 },
    ],
    fox: [
        { image: require('../../../assets/pixel-arts/buttons/fox-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/fox-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/fox-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/fox-button-480.png'), width: 480, height: 80 },
    ],
    bear: [
        { image: require('../../../assets/pixel-arts/buttons/bear-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/bear-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/bear-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/bear-button-480.png'), width: 480, height: 80 },
    ],
    default: [
        { image: require('../../../assets/pixel-arts/buttons/default-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/default-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/default-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/default-button-480.png'), width: 480, height: 80 },
    ]
};

const BUTTON_IMAGES_PRESSED = {
    frog: [
        { image: require('../../../assets/pixel-arts/buttons/frog-reversed-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/frog-reversed-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/frog-reversed-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/frog-reversed-button-480.png'), width: 480, height: 80 },
    ],
    fox: [
        { image: require('../../../assets/pixel-arts/buttons/fox-reversed-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/fox-reversed-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/fox-reversed-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/fox-reversed-button-480.png'), width: 480, height: 80 },
    ],
    bear: [
        { image: require('../../../assets/pixel-arts/buttons/bear-reversed-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/bear-reversed-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/bear-reversed-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/bear-reversed-button-480.png'), width: 480, height: 80 },
    ],
    default: [
        { image: require('../../../assets/pixel-arts/buttons/default-reversed-button-240.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/default-reversed-button-320.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/default-reversed-button-400.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/default-reversed-button-480.png'), width: 480, height: 80 },
    ]
};

const DEFAULT_HEIGHT = 32;

const COMMON_CONFIG = {
    fontSize: FONT_SIZE.ButtonPixel,
    defaultHeight: DEFAULT_HEIGHT,
    paddingVertical: 8,
    paddingHorizontal: 12,
};

const selectBestImage = (theme: ThemeType, desiredWidth: number, desiredHeight: number, pressed: boolean = false) => {
    const images = pressed ? BUTTON_IMAGES_PRESSED[theme] : BUTTON_IMAGES[theme];
    const targetRatio = desiredWidth / desiredHeight;
    
    let bestImage = images[0];
    let bestRatioDiff = Math.abs((images[0].width / images[0].height) - targetRatio);
    
    for (const img of images) {
        const imgRatio = img.width / img.height;
        const ratioDiff = Math.abs(imgRatio - targetRatio);
        
        if (ratioDiff < bestRatioDiff) {
            bestRatioDiff = ratioDiff;
            bestImage = img;
        }
    }
    
    return bestImage.image;
};

export const PixelButton: React.FC<PixelButtonProps> = ({ 
    theme, 
    text, 
    selected = false, 
    onPress,
    height = DEFAULT_HEIGHT,
    disabled = false,
}) => {
    const [pressed, setPressed] = useState(false);
    
    const textColor = THEME_COLORS[theme].colorText;
    // Calcular el ancho deseado considerando la altura para mantener la proporción
    const baseWidth = text.length * 10 + COMMON_CONFIG.paddingHorizontal * 6;
    const heightRatio = height / COMMON_CONFIG.defaultHeight;
    const desiredWidth = baseWidth * heightRatio;
    const desiredHeight = height;
    const isPressed = selected || pressed || disabled;
    const buttonImage = selectBestImage(theme, desiredWidth, desiredHeight, isPressed);
    
    // Ajustar el fontSize y padding proporcionalmente con la altura
    const adjustedFontSize = COMMON_CONFIG.fontSize * heightRatio;
    const adjustedPaddingVertical = COMMON_CONFIG.paddingVertical * heightRatio;
    const adjustedPaddingHorizontal = COMMON_CONFIG.paddingHorizontal * heightRatio;

    const handlePress = () => {
        if (!selected && !disabled) {
            setPressed(true);
            setTimeout(() => setPressed(false), 300);
            onPress?.();
        }
    };

    return (
        <TouchableOpacity onPress={handlePress} activeOpacity={0.8} disabled={disabled}>
            <ImageBackground
                source={buttonImage}
                style={[
                    styles.button,
                    {
                        width: desiredWidth,
                        height: desiredHeight,
                        paddingVertical: adjustedPaddingVertical,
                        paddingHorizontal: adjustedPaddingHorizontal,
                        opacity: disabled ? 0.7 : 1,
                    },
                ]}
                resizeMode="stretch"
            >
                <Text
                    style={[
                        {
                            color: textColor,
                            fontSize: adjustedFontSize,
                        },
                        styles.buttonLabel,
                    ]}
                >
                    {text}
                </Text>
            </ImageBackground>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonLabel: {
        fontFamily: FONT_FAMILY.titles,
        textTransform: 'uppercase',
        textAlign: 'center',
        textAlignVertical: 'center',
    }
});
