import { useState } from "react";

function UserCard({
  semester = "Fall 2026",
  users = [],
  onUserPicked,
  isLoading = false,
  loadError = "",
}) {
  const [userName, setUserName] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function handleSearch() {
    const trimmedName = userName.trim();

    if (!trimmedName) {
      setSelectedUser(null);
      setError("Please enter your name.");
      setStatus("");
      return;
    }

    const matchedUser = users.find((user) => {
      return (
        user.name?.toLowerCase() === trimmedName.toLowerCase() &&
        user.email &&
        user.school?.name
      );
    });

    if (!matchedUser) {
      setSelectedUser(null);
      setError("User not found. Enter a name from the list.");
      setStatus("");
      return;
    }

    setError("");
    setSelectedUser(matchedUser);
    setStatus("User found. Directory item was updated.");

    if (onUserPicked) {
      onUserPicked(matchedUser.name);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter") {
      handleSearch();
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    handleSearch();
  }

  return (
    <section className="user-card-panel">
      <div className="user-card-header">
        <h1>User Information</h1>
        <h3>{semester} Semester</h3>
        <p>Welcome to WEBD 172 - Users</p>
      </div>

      <form className="user-card-search" onSubmit={handleSubmit}>
        <label htmlFor="user-search" className="sr-only">
          Enter user name
        </label>
        <input
          id="user-search"
          type="text"
          value={userName}
          placeholder="Enter user name"
          className="user-card-input"
          onChange={(event) => setUserName(event.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button type="submit">Get User Info</button>
      </form>

      {isLoading ? (
        <p className="user-card-status" role="status" aria-live="polite">
          Loading users...
        </p>
      ) : null}
      {loadError ? (
        <p className="user-card-error" role="alert" aria-live="assertive">
          {loadError}
        </p>
      ) : null}
      {status ? (
        <p className="user-card-status" role="status" aria-live="polite">
          {status}
        </p>
      ) : null}

      {error ? (
        <p className="user-card-error" role="alert" aria-live="assertive">
          {error}
        </p>
      ) : null}
      {selectedUser ? (
        <div className="user-card-message">
          <h2>{selectedUser.name}</h2>
          <p>
            <strong>Email:</strong> {selectedUser.email}
          </p>
          <p>
            <strong>School:</strong> {selectedUser.school.name}
          </p>
          <p className="semester-info">{semester}</p>
        </div>
      ) : null}
    </section>
  );
}

export default UserCard;
