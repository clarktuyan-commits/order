import React from 'react';
import {
    StyleSheet,
    TextInput,
    TextInputProps,
    View,
} from 'react-native';

interface SearchBarProps extends TextInputProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

export default function SearchBar({
    value,
    onChangeText,
    placeholder = 'Search...',
    ...rest
}: SearchBarProps) {
    return (
        <View style={styles.container}>
            <View style={styles.iconBox}>
                {/* Search icon using text */}
                <TextInput
                    editable={false}
                    value="🔍"
                    style={styles.icon}
                />
            </View>
            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor="#7a7265"
                selectionColor="#f5a623"
                returnKeyType="search"
                {...rest}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1e1b17',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#2e2a24',
        paddingHorizontal: 14,
        marginHorizontal: 16,
        marginVertical: 8,
        height: 48,
    },
    iconBox: {
        marginRight: 8,
    },
    icon: {
        fontSize: 16,
        padding: 0,
    },
    input: {
        flex: 1,
        color: '#f0ebe3',
        fontSize: 15,
        fontWeight: '400',
    },
});