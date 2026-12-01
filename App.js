import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import NotesScreen from "./src/components/NotesScreen";

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <NotesScreen />
    </SafeAreaProvider>
  );
}
