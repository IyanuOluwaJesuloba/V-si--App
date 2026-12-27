import React, { useState } from 'react';
import { View, StyleSheet, Platform, Pressable } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { VText } from './Text';
import { VButton } from './Button';
import { useTheme } from '../../context/ThemeContext';
import { Colors, Spacing, Radii } from '../../constants/theme';

interface VDatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
  mode?: 'date' | 'time' | 'datetime';
  minimumDate?: Date;
  maximumDate?: Date;
  label?: string;
  placeholder?: string;
  error?: string;
}

export const VDatePicker: React.FC<VDatePickerProps> = ({
  value,
  onChange,
  mode = 'date',
  minimumDate,
  maximumDate,
  label,
  placeholder = 'Select date',
  error,
}) => {
  const { colors, isDark } = useTheme();
  const [show, setShow] = useState(false);
  const [tempDate, setTempDate] = useState<Date>(value || new Date());

  const bgColor = colors.surface;
  const textColor = colors.text;
  const mutedColor = colors.textSecondary;
  const borderColor = error ? Colors.error : colors.border;

  const handleChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShow(false);
      if (event.type === 'set' && selectedDate) {
        onChange(selectedDate);
      }
    } else {
      // iOS: update temp date, user confirms with Done button
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  const handleIOSConfirm = () => {
    onChange(tempDate);
    setShow(false);
  };

  const handleIOSCancel = () => {
    setShow(false);
    setTempDate(value || new Date());
  };

  const handleClear = () => {
    onChange(null);
  };

  const formatDate = (date: Date | null) => {
    if (!date) return placeholder;
    
    if (mode === 'date') {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } else if (mode === 'time') {
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      });
    } else {
      return date.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    }
  };

  return (
    <View style={styles.container}>
      {label && (
        <VText variant="caption" style={[styles.label, { color: textColor }]}>
          {label}
        </VText>
      )}
      
      <View style={styles.row}>
        <Pressable
          onPress={() => setShow(true)}
          style={[
            styles.input,
            { backgroundColor: bgColor, borderColor },
          ]}
        >
          <VText 
            variant="body" 
            style={{ color: value ? textColor : mutedColor }}
          >
            {formatDate(value)}
          </VText>
        </Pressable>

        {value && (
          <Pressable
            onPress={handleClear}
            style={[styles.clearButton, { backgroundColor: bgColor, borderColor }]}
          >
            <VText variant="body" style={{ color: mutedColor }}>✕</VText>
          </Pressable>
        )}
      </View>

      {error && (
        <VText variant="caption" style={styles.error}>
          {error}
        </VText>
      )}

      {show && (
        <>
          {Platform.OS === 'ios' && (
            <View style={[styles.iosPickerContainer, { backgroundColor: bgColor }]}>
              <View style={styles.iosHeader}>
                <Pressable onPress={handleIOSCancel}>
                  <VText variant="body" style={{ color: mutedColor }}>
                    Cancel
                  </VText>
                </Pressable>
                <Pressable onPress={handleIOSConfirm}>
                  <VText variant="body" style={{ color: colors.accent }}>
                    Done
                  </VText>
                </Pressable>
              </View>
              
              <DateTimePicker
                value={tempDate}
                mode={mode}
                display="spinner"
                onChange={handleChange}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                textColor={textColor}
              />
            </View>
          )}

          {Platform.OS === 'android' && (
            <DateTimePicker
              value={value || new Date()}
              mode={mode}
              display="default"
              onChange={handleChange}
              minimumDate={minimumDate}
              maximumDate={maximumDate}
            />
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  label: {
    marginBottom: Spacing.xs,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 48,
    justifyContent: 'center',
  },
  clearButton: {
    borderWidth: 1,
    borderRadius: Radii.md,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  iosPickerContainer: {
    marginTop: Spacing.md,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.navy200,
  },
  iosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.navy200,
  },
});
