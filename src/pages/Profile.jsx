import { useAuth } from '../lib/authContext.jsx';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="page-panel">
      <h1>Profile</h1>
      <div className="profile-card">
        <p>
          <strong>Name:</strong> {user?.firstName} {user?.middleName} {user?.lastName}
        </p>
        <p>
          <strong>Email:</strong> {user?.email}
        </p>
        <p>
          <strong>Gender:</strong> {user?.gender || 'Not provided'}
        </p>
        <p>
          <strong>Birthdate:</strong> {user?.birthdate || 'Not provided'}
        </p>
        <p>
          <strong>User ID:</strong> {user?.id}
        </p>
      </div>
      <section className="profile-notes">
        <h2>Budget Buddy Tips</h2>
        <p>Keep your profile updated and use the Charts section to monitor spending changes each month.</p>
      </section>
    </div>
  );
}
