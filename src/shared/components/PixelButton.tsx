import React, { useState } from 'react';
import { TouchableOpacity, ImageBackground, Text, StyleSheet } from 'react-native';
import { THEME_COLORS, FONT_FAMILY, FONT_SIZE } from '../../styles/theme';
import { ThemeType } from '../../features/pet/hooks/useTheme';

type PixelButtonProps = {
    theme: ThemeType;
    text: string;
    selected?: boolean;
    onPress?: () => void;
    size?: 's' | 'm' | 'l' | 'xl';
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

const SIZE_MAP = {
    s: {
        height: 30,
        width: 150,
        image_idx: 1,
        fontSize: 11,
        paddingVertical: 10,
    },
    m: {
        height: 34,
        width: 200,
        image_idx: 2,
        fontSize: 12,
        paddingVertical: 12,
    },
    l: {
        height: 40,
        width: 240,
        image_idx: 3,
        fontSize: 14,
        paddingVertical: 14,
    },
    xl: {
        height: 40,
        width: 320,
        image_idx: 3,
        fontSize: 14,
        paddingVertical: 14,
    },
};
const DEFAULT_SIZE = 'l';

export const PixelButton: React.FC<PixelButtonProps> = ({
    theme,
    text,
    selected = false,
    onPress,
    size = DEFAULT_SIZE,
    disabled = false,
}) => {
    const [pressed, setPressed] = useState(false);
    const textColor = THEME_COLORS[theme].colorText;
    const buttonHeight = SIZE_MAP[size].height;
    const buttonWidth = SIZE_MAP[size].width;
    const isPressed = selected || pressed || disabled;
    const bestImageObj = isPressed
        ? BUTTON_IMAGES_PRESSED[theme][SIZE_MAP[size].image_idx]
        : BUTTON_IMAGES[theme][SIZE_MAP[size].image_idx];
    const adjustedFontSize = SIZE_MAP[size].fontSize;
    const adjustedPaddingVertical = SIZE_MAP[size].paddingVertical;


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
                source={bestImageObj.image}
                style={[
                    styles.button,
                    {
                        width: buttonWidth,
                        height: buttonHeight,
                        paddingVertical: adjustedPaddingVertical,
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
