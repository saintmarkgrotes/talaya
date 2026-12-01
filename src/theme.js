import { Platform } from "react-native";

export const colors = {
  sage: "#839779",
  sageLight: "#E8EDE3",
  cream: "#FAF8F3",
  ink: "#2D332C",
  muted: "#6C7367",
  border: "#E5E7DE",
  white: "#FFFFFF",
  green: "#4F6247",
  danger: "#9D453C",
};
export const serif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia",
});
