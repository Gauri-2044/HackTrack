import AppRoutes from "./utils/AppRoutes";
import { HackDropProvider } from "./context/HackDropContext";
import { WorkspaceProvider } from "./context/WorkspaceContext";

function App() {
  return (
    <WorkspaceProvider>
      <HackDropProvider>
        <AppRoutes />
      </HackDropProvider>
    </WorkspaceProvider>
  );
}

export default App;