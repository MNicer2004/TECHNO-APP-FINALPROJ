import React, { useState } from 'react';
import { View, TextInput, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function Input({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, error }) {
  const [show, setShow] = useState(false);
  const isSecure = secureTextEntry && !show;
  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputWrap, error && styles.errorWrap]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={isSecure}
          keyboardType={keyboardType || 'default'}
          placeholderTextColor={Colors.textLight}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setShow(!show)} style={styles.eye}>
            <Ionicons name={show ? 'eye-off' : 'eye'} size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.md },
  label: { ...Typography.caption, marginBottom: Spacing.xs, fontWeight: '500' },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
  },
  input: { flex: 1, paddingVertical: Spacing.md, color: Colors.text, fontSize: 16 },
  eye: { marginLeft: Spacing.sm },
  error: { ...Typography.small, color: Colors.danger, marginTop: Spacing.xs },
  errorWrap: { borderColor: Colors.danger },
});
