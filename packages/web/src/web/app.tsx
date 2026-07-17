import { Route, Switch, Redirect } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { ProtectedRoute } from "./components/protected-route";
import SignInPage from "./pages/sign-in";
import DashboardPage from "./pages/dashboard";
import MeetingDetailPage from "./pages/meeting-detail";
import ChatPage from "./pages/chat";
import SettingsPage from "./pages/settings";
import WidgetPage from "./pages/widget";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/">
          <Redirect to="/dashboard" />
        </Route>
        <Route path="/sign-in" component={SignInPage} />
        <Route path="/widget" component={WidgetPage} />
        <Route path="/dashboard">
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        </Route>
        <Route path="/meetings/:id">
          <ProtectedRoute>
            <MeetingDetailPage />
          </ProtectedRoute>
        </Route>
        <Route path="/chat">
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        </Route>
        <Route path="/settings">
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        </Route>
      </Switch>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
