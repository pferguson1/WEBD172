import { useState } from "react";

function UserForm({ onAddUser, latestAddedUser = null }) {
  const [userName, setUserName] = useState("");

  function handleUserNameChange(event) {
    setUserName(event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedUserName = userName.trim();

    if (trimmedUserName === "") {
      return;
    }

    onAddUser(trimmedUserName);
    setUserName("");
  }

  return (
    <form
      className="user-form"
      onSubmit={handleSubmit}
      aria-labelledby="new-user-label"
    >
      <label htmlFor="userName">New User</label>
      <p id="new-user-label" className="sr-only">
        Add a new user to the directory
      </p>

      <div className="user-form-row">
        <input
          id="userName"
          type="text"
          value={userName}
          onChange={handleUserNameChange}
          placeholder="Enter a user name"
          required
          aria-required="true"
        />

        <button type="submit">Add User</button>
      </div>

      {latestAddedUser ? (
        <p className="new-user-preview" role="status" aria-live="polite">
          New user added: <strong>{latestAddedUser.name}</strong>
        </p>
      ) : null}
    </form>
  );
}

export default UserForm;
