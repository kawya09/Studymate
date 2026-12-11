import { useState } from "react"
import { Pressable, Text, TextInput, View, type TextInputProps } from "react-native"
import { Icon, type IconName } from "./Icon"
import { Colors } from "@/constants/theme"

interface TextFieldProps
  extends Pick<
    TextInputProps,
    | "value"
    | "onChangeText"
    | "placeholder"
    | "keyboardType"
    | "autoCapitalize"
    | "autoComplete"
    | "autoCorrect"
    | "returnKeyType"
    | "onSubmitEditing"
    | "maxLength"
    | "editable"
  > {
  label: string
  icon?: IconName
  error?: string
  /** Renders a password field with a show/hide toggle. */
  secure?: boolean
  multiline?: boolean
}

export const TextField = ({
  label,
  icon,
  error,
  secure = false,
  multiline = false,
  editable = true,
  ...inputProps
}: TextFieldProps) => {
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(true)

  const borderClass = error ? "border-danger" : focused ? "border-primary" : "border-line"

  return (
    <View className="mb-4">
      <Text className="text-sm font-semibold text-ink mb-1.5">{label}</Text>
      <View
        className={`flex-row rounded-2xl border bg-white px-4 ${borderClass} ${
          multiline ? "items-start" : "items-center"
        } ${editable ? "" : "opacity-60"}`}
      >
        {icon && (
          <View className={multiline ? "pt-3.5" : ""}>
            <Icon name={icon} size={20} color={focused ? Colors.primary : Colors.inkFaint} />
          </View>
        )}
        <TextInput
          {...inputProps}
          editable={editable}
          multiline={multiline}
          secureTextEntry={secure && hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholderTextColor={Colors.inkFaint}
          accessibilityLabel={label}
          className={`flex-1 text-base text-ink py-3.5 ${icon ? "ml-3" : ""}`}
          style={multiline ? { minHeight: 96, textAlignVertical: "top" } : undefined}
        />
        {secure && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={hidden ? "Show password" : "Hide password"}
          >
            <Icon name={hidden ? "visibility" : "visibility-off"} size={22} color={Colors.inkSoft} />
          </Pressable>
        )}
      </View>
      {error ? <Text className="text-danger text-xs font-medium mt-1.5">{error}</Text> : null}
    </View>
  )
}
