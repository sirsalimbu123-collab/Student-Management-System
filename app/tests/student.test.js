
import { assertEquals } from "jsr:@std/assert";
import { validateStudent } from "../validators/studentValidators.js";

const validStudent = {
    fullName: "Test Student",
    dateOfBirth: "2000-01-01",
    email: "test@example.com",
    phoneNumber: "12345",
    programID: 1,
    isActive: true
};

// 1. Valid student details
Deno.test("Valid student details should be accepted", () => {
    const result = validateStudent(validStudent);

    assertEquals(result.error, undefined);
    assertEquals(result.student.fullName, "Test Student");
});

// 2. Empty full name
Deno.test("Empty full name should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        fullName: ""
    });

    assertEquals(
        result.error,
        "Please complete all required fields."
    );
});

// 3. Empty date of birth
Deno.test("Empty date of birth should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        dateOfBirth: ""
    });

    assertEquals(
        result.error,
        "Please complete all required fields."
    );
});

// 4. Empty email
Deno.test("Empty email should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        email: ""
    });

    assertEquals(
        result.error,
        "Please complete all required fields."
    );
});

// 5. Empty phone number
Deno.test("Empty phone number should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        phoneNumber: ""
    });

    assertEquals(
        result.error,
        "Please complete all required fields."
    );
});

// 6. Phone number below minimum boundary
Deno.test("Phone number with 4 characters should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        phoneNumber: "1234"
    });

    assertEquals(
        result.error,
        "Enter a valid phone number."
    );
});

// 7. Phone number at minimum boundary
Deno.test("Phone number with 5 characters should be accepted", () => {
    const result = validateStudent({
        ...validStudent,
        phoneNumber: "12345"
    });

    assertEquals(result.error, undefined);
});

// 8. Phone number above minimum boundary
Deno.test("Phone number with 6 characters should be accepted", () => {
    const result = validateStudent({
        ...validStudent,
        phoneNumber: "123456"
    });

    assertEquals(result.error, undefined);
});

// 9. Invalid email
Deno.test("Invalid email should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        email: "invalid-email"
    });

    assertEquals(
        result.error,
        "Enter a valid email address."
    );
});

// 10. Valid email
Deno.test("Valid email should be accepted", () => {
    const result = validateStudent({
        ...validStudent,
        email: "student@example.com"
    });

    assertEquals(result.error, undefined);
});

// 11. Incorrect date format
Deno.test("Incorrect date format should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        dateOfBirth: "01-01-2000"
    });

    assertEquals(
        result.error,
        "Enter a valid date of birth."
    );
});

// 12. Invalid calendar date
Deno.test("Impossible calendar date should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        dateOfBirth: "2026-02-30"
    });

    assertEquals(
        result.error,
        "Enter a real calendar date."
    );
});

// 13. Future date of birth
Deno.test("Future date of birth should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        dateOfBirth: "2999-01-01"
    });

    assertEquals(
        result.error,
        "Date of birth cannot be in the future."
    );
});

// 14. Programme ID zero
Deno.test("Programme ID zero should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        programID: 0
    });

    assertEquals(
        result.error,
        "Enter a valid Programme ID."
    );
});

// 15. Negative programme ID
Deno.test("Negative programme ID should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        programID: -1
    });

    assertEquals(
        result.error,
        "Enter a valid Programme ID."
    );
});

// 16. Decimal programme ID
Deno.test("Decimal programme ID should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        programID: 1.5
    });

    assertEquals(
        result.error,
        "Enter a valid Programme ID."
    );
});

// 17. Non-Boolean active status
Deno.test("Non-Boolean active status should be rejected", () => {
    const result = validateStudent({
        ...validStudent,
        isActive: "active"
    });

    assertEquals(
        result.error,
        "Please select the student status."
    );
});

// 18. Valid inactive status
Deno.test("Boolean false active status should be accepted", () => {
    const result = validateStudent({
        ...validStudent,
        isActive: false
    });

    assertEquals(result.error, undefined);
});
