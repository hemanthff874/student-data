# API Documentation - Student Database Management System

All endpoints communicate using JSON payloads and expect standard REST headers. Routes marked with 🔒 require authentication via a JWT token.

---

## 🔒 Authentication & Headers

Protected routes expect the following authorization header containing the JWT token returned by the login endpoint:

```http
Authorization: Bearer <your_jwt_token_here>
```

---

## 🔑 Authentication Endpoints

### 1. Admin Login
- **URL**: `/api/auth/login`
- **Method**: `POST`
- **Access**: Public
- **Request Body**:
  ```json
  {
    "username": "admin",
    "password": "admin123"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiIsIn...",
    "admin": {
      "id": "60c72b2f9b1d8b24884d4a12",
      "name": "System Administrator",
      "username": "admin",
      "email": "admin@school.com"
    }
  }
  ```

### 2. Get Admin Details 🔒
- **URL**: `/api/auth/me`
- **Method**: `GET`
- **Success Response (200 OK)**:
  ```json
  {
    "_id": "60c72b2f9b1d8b24884d4a12",
    "name": "System Administrator",
    "username": "admin",
    "email": "admin@school.com",
    "createdAt": "2026-05-21T22:50:35.000Z"
  }
  ```

### 3. Update Admin Password 🔒
- **URL**: `/api/auth/update-password`
- **Method**: `PUT`
- **Request Body**:
  ```json
  {
    "currentPassword": "admin123",
    "newPassword": "newSecurePassword123"
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Password updated successfully"
  }
  ```

---

## 🎓 Student Profile Endpoints

### 1. List Students (with search & filters) 🔒
- **URL**: `/api/students`
- **Method**: `GET`
- **Query Parameters**:
  - `search` (Optional): String filter (matches Name, Roll Number, or Email)
  - `department` (Optional): Matches exact department
  - `semester` (Optional): Matches exact semester
- **Success Response (200 OK)**:
  ```json
  [
    {
      "_id": "60c72b2f9b1d8b24884d4a21",
      "name": "Jane Doe",
      "rollNumber": "CS202601",
      "email": "jane.doe@school.com",
      "phone": "9876543210",
      "department": "Computer Science",
      "semester": "Semester 4",
      "address": "123 University Lane, Campus Town",
      "parentDetails": {
        "name": "John Doe",
        "phone": "9876543211"
      },
      "photoUrl": "/uploads/1716382103823-photo.jpg",
      "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANS...",
      "createdAt": "2026-05-21T22:50:35.000Z"
    }
  ]
  ```

### 2. Create Student 🔒
- **URL**: `/api/students`
- **Method**: `POST`
- **Content-Type**: `multipart/form-data`
- **Request Body (Form Fields)**:
  - `name`: String
  - `rollNumber`: String (Unique)
  - `phone`: String
  - `email`: String (Unique)
  - `department`: String
  - `semester`: String
  - `address`: String
  - `parentName`: String
  - `parentPhone`: String
  - `photo` (Optional): File binary
- **Success Response (210 Created)**:
  - Returns the newly created student record, including the generated `photoUrl` and `qrCode` base64 string.

### 3. Update Student 🔒
- **URL**: `/api/students/:id`
- **Method**: `PUT`
- **Content-Type**: `multipart/form-data`
- **Request Body (Form Fields)**:
  - Supports any subset of fields defined in *Create Student*.
- **Success Response (200 OK)**:
  - Returns the updated student record.

### 4. Delete Student 🔒
- **URL**: `/api/students/:id`
- **Method**: `DELETE`
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Student and related records deleted successfully"
  }
  ```

---

## 📚 Course Module Endpoints

### 1. List Courses 🔒
- **URL**: `/api/courses`
- **Method**: `GET`

### 2. Create Course 🔒
- **URL**: `/api/courses`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "courseName": "Quantum Physics",
    "courseCode": "PHYS101",
    "credits": 3,
    "facultyName": "Richard Feynman"
  }
  ```

### 3. Update Course 🔒
- **URL**: `/api/courses/:id`
- **Method**: `PUT`

### 4. Delete Course 🔒
- **URL**: `/api/courses/:id`
- **Method**: `DELETE`

---

## 📝 Grade Endpoints

### 1. List All Grades (populated) 🔒
- **URL**: `/api/grades`
- **Method**: `GET`

### 2. Add or Update Grade 🔒
- **URL**: `/api/grades`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "studentId": "60c72b2f9b1d8b24884d4a21",
    "courseId": "60c72b2f9b1d8b24884d4a34",
    "marks": 85
  }
  ```
- **Success Response (200 OK)**:
  - Returns the populated grade card, automatically executing letter mappings:
  ```json
  {
    "_id": "60c72b2f9b1d8b24884d4a55",
    "student": {
      "_id": "60c72b2f9b1d8b24884d4a21",
      "name": "Jane Doe",
      "rollNumber": "CS202601"
    },
    "course": {
      "_id": "60c72b2f9b1d8b24884d4a34",
      "courseName": "Quantum Physics",
      "courseCode": "PHYS101",
      "credits": 3
    },
    "marks": 85,
    "grade": "A+"
  }
  ```

---

## 📅 Attendance Endpoints

### 1. Fetch Daily Roster 🔒
- **URL**: `/api/attendance`
- **Method**: `GET`
- **Query Parameters**:
  - `date` (Optional): `YYYY-MM-DD` (Returns logs matching date, otherwise returns all logs).

### 2. Submit Bulk Attendance 🔒
- **URL**: `/api/attendance/bulk`
- **Method**: `POST`
- **Request Body**:
  ```json
  {
    "date": "2026-05-22",
    "records": [
      { "studentId": "60c72b2f9b1d8b24884d4a21", "status": "Present" },
      { "studentId": "60c72b2f9b1d8b24884d4a22", "status": "Absent" },
      { "studentId": "60c72b2f9b1d8b24884d4a23", "status": "Late" }
    ]
  }
  ```
- **Success Response (200 OK)**:
  ```json
  {
    "message": "Successfully updated 3 attendance records",
    "data": [...]
  }
  ```
