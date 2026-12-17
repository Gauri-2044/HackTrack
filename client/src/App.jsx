import AppRoutes from "./utils/AppRoutes";
import { HackDropProvider } from "./context/HackDropContext";

function App() {
  return (
    <HackDropProvider>
      <AppRoutes />
    </HackDropProvider>
  );
}

export default App;