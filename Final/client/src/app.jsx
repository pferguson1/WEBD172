import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import UserForm from "./components/UserForm.jsx";
import UserPasswordForm from "./components/UserPassword.jsx";
import UserCard from "./components/UserCard.jsx";
import CourseCard from "./components/courseCard.jsx";
import UserFilter from "./components/UserFilter.jsx";
import UserList from "./components/UserList.jsx";
import UserSummary from "./components/UserSummary.jsx";
import {
  createUser,
  deleteUser as deleteUserRequest,
  getCourses,
  getUsers,
  updateUser,
  updateUserPassword,
} from "./api.js";

function createUsernameFromName(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, ".");
}

function createFictionalEmailFromUsername(username) {
  return `${username}@webd172.example`;
}

function createFictionalSchoolFromName(name) {
  const firstName = name.split(" ")[0] || "User";

  return {
    name: `${firstName} Creative Studio`,
  };
}

function createGeneratedPassword(username, id) {
  const idPart = String(id ?? "0000").slice(-4);
  return `${username}@${idPart}!`;
}

function normalizeUser(user) {
  const name = user.name?.trim() || "User";
  const id = user.id ?? user._id ?? Date.now();
  const username = user.username || createUsernameFromName(name);

  return {
    ...user,
    id,
    name,
    username,
    email: user.email || createFictionalEmailFromUsername(username),
    password: user.password || createGeneratedPassword(username, id),
    school: user.school?.name
      ? user.school
      : createFictionalSchoolFromName(name),
    completed: Boolean(user.completed),
  };
}

function isApiConnectionError(error) {
  if (!error) {
    return false;
  }

  const message = String(error.message || "").toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("networkerror") ||
    message.includes("network error")
  );
}

function replaceUserById(users, id, updatedUser) {
  return users.map((user) => {
    if (user.id === id) {
      return updatedUser;
    }

    return user;
  });
}

function App() {
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [coursesError, setCoursesError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [apiDisconnected, setApiDisconnected] = useState(false);
  const [apiRetryMessage, setApiRetryMessage] = useState("");

  const [filter, setFilter] = useState("all");
  const showApiBanner = apiDisconnected || Boolean(apiRetryMessage);

  useEffect(() => {
    document.title = `${users.length} Users`;
  }, [users]);

  function handleApiError(error, setErrorState, message, logLabel) {
    setErrorState(message);

    if (isApiConnectionError(error)) {
      setApiDisconnected(true);
    }

    console.error(logLabel, error);
  }

  const loadUsers = useCallback(async (options = {}) => {
    const { clearDisconnected = true } = options;

    setUsersLoading(true);
    setUsersError("");

    try {
      const loadedUsers = await getUsers();

      if (clearDisconnected) {
        setApiDisconnected(false);
      }

      const normalizedUsers = Array.isArray(loadedUsers)
        ? loadedUsers.map(normalizeUser)
        : [];

      setUsers(normalizedUsers);
      return true;
    } catch (error) {
      setUsers([]);
      handleApiError(
        error,
        setUsersError,
        "Unable to load users from API.",
        "Error loading users:",
      );
      return false;
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const loadCourses = useCallback(async (options = {}) => {
    const { clearDisconnected = true } = options;

    setCoursesLoading(true);
    setCoursesError("");

    try {
      const loadedCourses = await getCourses();

      if (clearDisconnected) {
        setApiDisconnected(false);
      }

      setCourses(loadedCourses);
      return true;
    } catch (error) {
      handleApiError(
        error,
        setCoursesError,
        "Unable to load courses from API.",
        "Error loading courses:",
      );
      return false;
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCourses();
  }, [loadCourses]);

  async function handleApiRetry() {
    setApiRetryMessage("Retrying...");

    const [usersLoaded, coursesLoaded] = await Promise.all([
      loadUsers({ clearDisconnected: false }),
      loadCourses({ clearDisconnected: false }),
    ]);

    if (usersLoaded && coursesLoaded) {
      setApiDisconnected(false);
      setApiRetryMessage("API Reconnected");

      setTimeout(() => {
        setApiRetryMessage("");
      }, 4000);

      return;
    }

    setApiDisconnected(true);
    setApiRetryMessage("Retry Failed");
  }

  async function addUser(name) {
    setUsersError("");

    try {
      const username = createUsernameFromName(name);
      const createdUser = await createUser({
        name,
        email: createFictionalEmailFromUsername(username),
        school: createFictionalSchoolFromName(name),
        completed: false,
      });

      const normalizedCreatedUser = normalizeUser(createdUser);
      setApiDisconnected(false);
      setUsers((previousUsers) => [...previousUsers, normalizedCreatedUser]);
      setActionMessage(`Added user: ${name}`);
    } catch (error) {
      handleApiError(
        error,
        setUsersError,
        "Unable to add user. Please try again.",
        "Error adding user:",
      );
    }
  }

  async function handleUserPasswordSubmit(password) {
    setUsersError("");

    const newestUser = users[0];

    if (!newestUser) {
      setActionMessage("Add a user before setting a password.");
      return;
    }

    try {
      await updateUserPassword(newestUser.id, password);
      setApiDisconnected(false);
      setActionMessage(`Password saved for: ${newestUser.name}`);
    } catch (error) {
      handleApiError(
        error,
        setUsersError,
        "Unable to save password. Please try again.",
        "Error saving password:",
      );
    }
  }

  async function toggleUser(id) {
    setUsersError("");

    const toggledUser = users.find((user) => {
      return user.id === id;
    });

    if (!toggledUser) {
      return;
    }

    try {
      const updatedUser = await updateUser(id, {
        completed: !toggledUser.completed,
      });

      const normalizedUpdatedUser = normalizeUser(updatedUser);
      setApiDisconnected(false);

      setUsers((previousUsers) => {
        return replaceUserById(previousUsers, id, normalizedUpdatedUser);
      });

      setActionMessage(
        `${!toggledUser.completed ? "Completed" : "Reopened"} user: ${toggledUser.name}`,
      );
    } catch (error) {
      handleApiError(
        error,
        setUsersError,
        "Unable to update user. Please try again.",
        "Error toggling user:",
      );
    }
  }

  async function deleteUser(id) {
    setUsersError("");

    const userToDelete = users.find((user) => {
      return user.id === id;
    });

    if (!userToDelete) {
      return;
    }

    try {
      await deleteUserRequest(id);
      setApiDisconnected(false);

      setUsers((previousUsers) => {
        return previousUsers.filter((user) => {
          return user.id !== id;
        });
      });

      setActionMessage(`Deleted user: ${userToDelete.name}`);
    } catch (error) {
      handleApiError(
        error,
        setUsersError,
        "Unable to delete user. Please try again.",
        "Error deleting user:",
      );
    }
  }

  async function markUserAsCompletedByName(name) {
    setUsersError("");

    const normalizedName = name.toLowerCase();
    const matchedUser = users.find((user) => {
      return user.name.toLowerCase() === normalizedName;
    });

    if (!matchedUser) {
      return;
    }

    if (matchedUser.completed) {
      setActionMessage(`Selected user: ${matchedUser.name}`);
      return;
    }

    try {
      const updatedUser = await updateUser(matchedUser.id, {
        completed: true,
      });

      const normalizedUpdatedUser = normalizeUser(updatedUser);
      setApiDisconnected(false);

      setUsers((previousUsers) => {
        return replaceUserById(
          previousUsers,
          matchedUser.id,
          normalizedUpdatedUser,
        );
      });

      setActionMessage(`Selected user: ${matchedUser.name}`);
    } catch (error) {
      handleApiError(
        error,
        setUsersError,
        "Unable to update selected user.",
        "Error selecting user:",
      );
    }
  }

  const completedUsers = users.filter((user) => {
    return user.completed;
  });

  const activeUsers = users.filter((user) => {
    return !user.completed;
  });

  const completedCount = completedUsers.length;
  const totalCount = users.length;

  let displayedUsers = users;

  if (filter === "active") {
    displayedUsers = activeUsers;
  }

  if (filter === "completed") {
    displayedUsers = completedUsers;
  }

  return (
    <main className="app" aria-labelledby="app-title">
      <Header />

      {showApiBanner ? (
        <div className="api-banner" role="alert">
          <span>
            {apiDisconnected
              ? "API disconnected. Start the backend server to load and save MongoDB data."
              : "API connection status updated."}
          </span>
          <button
            type="button"
            className="api-retry-button"
            onClick={handleApiRetry}
            disabled={usersLoading || coursesLoading}
          >
            {usersLoading || coursesLoading
              ? "Retrying..."
              : apiRetryMessage || "Retry API"}
          </button>
        </div>
      ) : null}

      <UserForm onAddUser={addUser} />
      <UserPasswordForm onAddUser={handleUserPasswordSubmit} />

      <UserSummary completedCount={completedCount} totalCount={totalCount} />

      {actionMessage ? (
        <p className="app-feedback" role="status" aria-live="polite">
          {actionMessage}
        </p>
      ) : null}

      <UserFilter currentFilter={filter} onFilterChange={setFilter} />

      <UserList
        users={displayedUsers}
        onToggleUser={toggleUser}
        onDeleteUser={deleteUser}
      />

      <UserCard
        users={users}
        onUserPicked={markUserAsCompletedByName}
        isLoading={usersLoading}
        loadError={usersError}
      />
      <CourseCard
        section="Welcome to WEBD 172 - Courses"
        courses={courses}
        isLoading={coursesLoading}
        loadError={coursesError}
      />
    </main>
  );
}

export default App;
