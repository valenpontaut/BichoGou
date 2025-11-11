import React from 'react';
import { TouchableOpacity, ImageBackground, Text, StyleSheet } from 'react-native';
import { FONT_FAMILY, FONT_SIZE } from '../../styles/theme';

type PixelButtonProps = {
    theme: 'frog';
    text: string;
    selected?: boolean;
    onPress?: () => void;
};

const BUTTON_IMAGES = {
    frog: [
        { image: require('../../../assets/pixel-arts/buttons/button-1.png'), width: 240, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/button-2.png'), width: 320, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/button-3.png'), width: 400, height: 80 },
        { image: require('../../../assets/pixel-arts/buttons/button-4.png'), width: 480, height: 80 },
    ],
};

const THEME_CONFIG = {
    frog: {
        textColor: '#0E3A11',
        fontSize: FONT_SIZE.ButtonPixel,
        height: 32,
        paddingVertical: 8,
        paddingHorizontal: 12,
    },
};

const selectBestImage = (theme: 'frog', desiredWidth: number, desiredHeight: number) => {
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
    const config = THEME_CONFIG[theme];
    const desiredWidth = text.length * 10 + config.paddingHorizontal * 6;
    const desiredHeight = config.height;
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
                        paddingVertical: config.paddingVertical,
                        paddingHorizontal: config.paddingHorizontal,
                    },
                    !selected && styles.buttonInactive,
                ]}
                resizeMode="stretch"
            >
                <Text
                    style={[
                        styles.buttonText,
                        {
                            color: config.textColor,
                            fontSize: config.fontSize,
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
