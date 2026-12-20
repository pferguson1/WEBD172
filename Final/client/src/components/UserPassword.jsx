import { useState } from "react";

// Create a UserPassword Form component that allows users to enter a password and confirm it. The component should validate that the password and hash it in the api. This form should be identical to the UserForm component, but with two input fields for password and confirm password. The form should validate that both passwords match before calling the onAddUser function.

function UserPasswordForm({ onAddUser }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function handlePasswordChange(event) {
    setPassword(event.target.value);
  }

  function handleConfirmPasswordChange(event) {
    setConfirmPassword(event.target.value);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    onAddUser(password);
    setPassword("");
    setConfirmPassword("");
    setError("");
  }

  return (
    <form
      className="user-form"
      onSubmit={handleSubmit}
      aria-labelledby="password-form-label"
    >
      <label id="password-form-label" htmlFor="password">
        Password
      </label>

      <div className="user-form-row">
        <input
          id="password"
          type="password"
          value={password}
          onChange={handlePasswordChange}
          placeholder="Enter password"
          required
          aria-required="true"
        />

        <input
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
          placeholder="Confirm password"
          required
          aria-required="true"
        />

        <button type="submit">Save Password</button>
      </div>

      {error ? (
        <p className="user-card-error" role="alert" aria-live="assertive">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export default UserPasswordForm;
