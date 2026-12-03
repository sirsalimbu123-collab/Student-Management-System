export function validateStudent(data) {
    const fullName = String(data.fullName ?? "").trim();
    const dateOfBirth = String(data.dateOfBirth ?? "").trim();
    const email = String(data.email ?? "").trim();
    const phoneNumber = String(data.phoneNumber ?? "").trim();
    const programID = Number(data.programID);
    const isActive = data.isActive;

    if (!fullName || !dateOfBirth || !email || !phoneNumber) {
        return { error: "Please complete all required fields." };
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(dateOfBirth)) {
        return { error: "Enter a valid date of birth." };
    }

    const [year, month, day] = dateOfBirth.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return { error: "Enter a real calendar date." };
    }

    if (date > new Date()) {
        return { error: "Date of birth cannot be in the future." };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { error: "Enter a valid email address." };
    }

    if (phoneNumber.length < 5) {
        return { error: "Enter a valid phone number." };
    }

    if (!Number.isInteger(programID) || programID <= 0) {
        return { error: "Enter a valid Programme ID." };
    }

    if (typeof isActive !== "boolean") {
        return { error: "Please select the student status." };
    }

    return {
        student: {
            fullName,
            dateOfBirth,
            email,
            phoneNumber,
            programID,
            isActive
        }
    };
}