import React from 'react';
import { TouchableOpacity, ImageBackground, Text, StyleSheet } from 'react-native';
import { FONT_FAMILY, FONT_SIZE } from '../../styles/theme';

type PixelButtonProps = {
    theme: 'frog' | 'fox' | 'bear';
    text: string;
    selected?: boolean;
    onPress?: () => void;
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
};

const THEME_COLORS = {
    frog: '#01343d',
    fox: '#5c0029',
    bear: '#43235f',
};

const COMMON_CONFIG = {
    fontSize: FONT_SIZE.ButtonPixel,
    height: 32,
    paddingVertical: 8,
    paddingHorizontal: 12,
};

const selectBestImage = (theme: 'frog' | 'fox' | 'bear', desiredWidth: number, desiredHeight: number) => {
    const images = BUTTON_IMAGES[theme];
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
    selected = true, 
    onPress 
}) => {
    const textColor = THEME_COLORS[theme];
    const desiredWidth = text.length * 10 + COMMON_CONFIG.paddingHorizontal * 6;
    const desiredHeight = COMMON_CONFIG.height;
    const selectedImage = selectBestImage(theme, desiredWidth, desiredHeight);

    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
            <ImageBackground
                source={selectedImage}
                style={[
                    styles.button,
                    {
                        width: desiredWidth,
                        height: desiredHeight,
                        paddingVertical: COMMON_CONFIG.paddingVertical,
                        paddingHorizontal: COMMON_CONFIG.paddingHorizontal,
                    },
                    !selected && styles.buttonInactive,
                ]}
                resizeMode="stretch"
            >
                <Text
                    style={[
                        styles.buttonText,
                        {
                            color: textColor,
                            fontSize: COMMON_CONFIG.fontSize,
                        },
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
    buttonInactive: {
        opacity: 0.4,
    },
    buttonText: {
        fontFamily: FONT_FAMILY.titles,
        textAlign: 'center',
        textAlignVertical: 'center',
        lineHeight: 19,
    },
});
