import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { ButtonProps } from "@/types/type";

type IconComponent = React.ComponentType<{ color?: string; size?: number }>;

type CustomButtonProps = ButtonProps & {
  title: string;
  className?: string;
  IconLeft?: IconComponent;
  IconRight?: IconComponent;
};

const getBgVariantStyle = (variant: ButtonProps["bgVariant"]) => {
  switch (variant) {
    case "primary":
      return "bg-blue-500";
    case "secondary":
      return "bg-gray-500";
    case "success":
      return "bg-green-500";
    case "outline":
      return "border-2 border-gray-500 bg-transparent";
    case "danger":
      return "bg-red-500";
    default:
      return "bg-gray-500";
  }
};

const getTextVariantStyle = (variant: ButtonProps["textVariant"]) => {
  switch (variant) {
    case "primary":
      return "text-white";
    case "secondary":
      return "text-gray-500";
    case "success":
      return "text-green-500";
    case "danger":
      return "text-red-500";
    case "outline":
      return "text-gray-200";
    default:
      return "text-gray-500";
  }
};

const CustomButton = ({
  title,
  bgVariant = "primary",
  textVariant = "primary",
  IconLeft,
  IconRight,
  className = "",
  ...props
}: CustomButtonProps) => {
  return (
    <TouchableOpacity
      className={`${getBgVariantStyle(bgVariant)} rounded px-4 py-2 ${className}`}
      {...props}
    >
      <View className="flex-row items-center justify-center gap-2">
        {IconLeft ? <IconLeft size={16} /> : null}
        <Text className={`${getTextVariantStyle(textVariant)} text-center`}>
          {title}
        </Text>
        {IconRight ? <IconRight size={16} /> : null}
      </View>
    </TouchableOpacity>
  );
};

export default CustomButton;
