const USERS_API_BASE =
  import.meta.env.VITE_USERS_API_BASE || "http://localhost:3000/api/users";

const COURSES_API_BASE =
  import.meta.env.VITE_COURSES_API_BASE || "http://localhost:3000/api/courses";

async function parseResponse(response) {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export const getUsers = async () => {
  const response = await fetch(USERS_API_BASE);
  return parseResponse(response);
};

export const createUser = async (userData) => {
  const response = await fetch(USERS_API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return parseResponse(response);
};

export const updateUser = async (id, updates) => {
  const response = await fetch(`${USERS_API_BASE}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });

  return parseResponse(response);
};

export const updateUserPassword = async (id, password) => {
  const response = await fetch(`${USERS_API_BASE}/${id}/password`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password }),
  });

  return parseResponse(response);
};

export const deleteUser = async (id) => {
  const response = await fetch(`${USERS_API_BASE}/${id}`, {
    method: "DELETE",
  });

  return parseResponse(response);
};

export const getCourses = async () => {
  const response = await fetch(COURSES_API_BASE);
  return parseResponse(response);
};

export const createCourse = async (courseData) => {
  const response = await fetch(COURSES_API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(courseData),
  });

  return parseResponse(response);
};

export const updateCourse = async (id, updates) => {
  const response = await fetch(`${COURSES_API_BASE}/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updates),
  });

  return parseResponse(response);
};

export const deleteCourse = async (id) => {
  const response = await fetch(`${COURSES_API_BASE}/${id}`, {
    method: "DELETE",
  });

  return parseResponse(response);
};
