function UserFilter({ currentFilter, onFilterChange }) {
  function showAllUsers() {
    onFilterChange("all");
  }

  function showActiveUsers() {
    onFilterChange("active");
  }

  function showCompletedUsers() {
    onFilterChange("completed");
  }

  return (
    <nav className="user-filters" aria-label="User filters">
      <button
        type="button"
        className={currentFilter === "all" ? "active-filter" : ""}
        onClick={showAllUsers}
        aria-pressed={currentFilter === "all"}
      >
        All
      </button>

      <button
        type="button"
        className={currentFilter === "active" ? "active-filter" : ""}
        onClick={showActiveUsers}
        aria-pressed={currentFilter === "active"}
      >
        Active
      </button>

      <button
        type="button"
        className={currentFilter === "completed" ? "active-filter" : ""}
        onClick={showCompletedUsers}
        aria-pressed={currentFilter === "completed"}
      >
        Completed
      </button>

      <button
        type="button"
        className={currentFilter === "API" ? "active-filter" : ""}
        onClick={showCompletedUsers}
        aria-pressed={currentFilter === "API"}
      >
        API
      </button>
    </nav>
  );
}

export default UserFilter;
