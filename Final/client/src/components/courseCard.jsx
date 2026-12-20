import { useState } from "react";

function CourseCard({
  semester = "Fall 2026",
  section = "",
  courses = [],
  onUserPicked,
  isLoading = false,
  loadError = "",
}) {
  const [courseNameInput, setCourseNameInput] = useState("");
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function handleSearch() {
    const trimmedName = courseNameInput.trim();

    if (!trimmedName) {
      setSelectedCourse(null);
      setError("Please enter a course name.");
      setStatus("");
      return;
    }

    const matchedCourse = courses.find((course) => {
      return course.courseName?.toLowerCase() === trimmedName.toLowerCase();
    });

    if (!matchedCourse) {
      setSelectedCourse(null);
      setError("Course not found. Enter a name from the list.");
      setStatus("");
      return;
    }

    setError("");
    setSelectedCourse(matchedCourse);
    setStatus("Course found.");

    if (onUserPicked) {
      onUserPicked(matchedCourse.courseName);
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
    <section className="course-card-panel">
      <div className="course-card-header">
        <h1>Course Information</h1>
        <h3>{semester} Semester</h3>
        <p>{section}</p>
      </div>

      <form className="course-card-search" onSubmit={handleSubmit}>
        <label htmlFor="course-search" className="sr-only">
          Enter course name
        </label>
        <input
          id="course-search"
          type="text"
          value={courseNameInput}
          onChange={(event) => setCourseNameInput(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter course name"
          className="course-card-input"
        />
        <button type="submit">Get Course Info</button>
      </form>

      {isLoading ? (
        <p className="course-card-status" role="status" aria-live="polite">
          Loading courses...
        </p>
      ) : null}
      {loadError ? (
        <p className="course-card-error" role="alert" aria-live="assertive">
          {loadError}
        </p>
      ) : null}
      {status ? (
        <p className="course-card-status" role="status" aria-live="polite">
          {status}
        </p>
      ) : null}

      {error ? (
        <p className="course-card-error" role="alert" aria-live="assertive">
          {error}
        </p>
      ) : null}

      {selectedCourse ? (
        <div className="course-card-message">
          <h2>{selectedCourse.courseName}</h2>
          <p>
            <strong>Course Code:</strong> {selectedCourse.courseCode}
          </p>
          <p>
            <strong>Instructor:</strong> {selectedCourse.instructor?.name}
          </p>
          <p className="semester-info">{semester}</p>
        </div>
      ) : null}
    </section>
  );
}

export default CourseCard;
