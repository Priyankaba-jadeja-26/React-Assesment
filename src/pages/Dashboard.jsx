import { useAuth } from "../context/useAuth";

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Welcome back, {user?.username}!</h1>
          <p>Here's an overview of your business workspace.</p>
        </div>
      </div>

      <div className="dashboard-welcome-card">
        <span className="welcome-label">YOUR WORKSPACE</span>
        <h2>{user?.role}</h2>
        <p>
          You are signed in to Padmnet.
          Your navigation is based on your assigned permissions.
        </p>
        <div className="workspace-details">
          <span>Organization</span>
          <strong>
            {user?.organizationId ?? "All Organizations"}
          </strong>
        </div>
      </div>
    </div>
  );
}