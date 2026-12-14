
$(document).ready(function () {

    // Enable custom validation when JavaScript is available
    $("#registrationForm").attr("novalidate", "novalidate");

    // jQuery animation
    $(".container").hide().fadeIn(600);

    // Approved email domains
    const allowedDomains = [
        "gmail.com",
        "yahoo.com",
        "yahoo.co.in",
        "outlook.com",
        "hotmail.com",
        "live.com",
        "icloud.com",
        "proton.me",
        "protonmail.com",
        "rediffmail.com",
        "aol.com",
        "msn.com",
        "mail.com",
        "gmx.com",
        "zoho.com",
        "yandex.com"
    ];

    // Calculate maximum allowed date of birth
    const today = new Date();

    const maxDOB = new Date(
        today.getFullYear() - 18,
        today.getMonth(),
        today.getDate()
    );

    // Handle leap-year rollover
    if (maxDOB.getMonth() !== today.getMonth()) {
        maxDOB.setDate(0);
    }

    const maxDate =
        maxDOB.getFullYear() + "-" +
        String(maxDOB.getMonth() + 1).padStart(2, "0") + "-" +
        String(maxDOB.getDate()).padStart(2, "0");

    $("#dob").attr("max", maxDate);

    // Display error message
    function showError(field, errorId, message) {
        $(field).removeClass("valid").addClass("invalid");
        $(errorId).text(message);
        return false;
    }

    // Display valid field
    function showSuccess(field, errorId) {
        $(field).removeClass("invalid").addClass("valid");
        $(errorId).text("");
        return true;
    }

    // Name validation
    function validateName() {

        const name = $("#fullname").val().trim();

        if (name === "") {
            return showError(
                "#fullname",
                "#nameError",
                "Full name is required."
            );
        }

        if (!/^[A-Za-z ]{3,50}$/.test(name)) {
            return showError(
                "#fullname",
                "#nameError",
                "Name must contain only letters and spaces (3-50 characters)."
            );
        }

        return showSuccess("#fullname", "#nameError");
    }

    // Email validation
    function validateEmail() {

        const email = $("#email").val().trim();

        const emailPattern =
            /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

        if (email === "") {
            return showError(
                "#email",
                "#emailError",
                "Email address is required."
            );
        }

        const localPart = email.split("@")[0];

        if (
            email.length > 254 ||
            !emailPattern.test(email) ||
            localPart.length > 64 ||
            localPart.startsWith(".") ||
            localPart.endsWith(".") ||
            localPart.includes("..")
        ) {
            return showError(
                "#email",
                "#emailError",
                "Please enter a valid email address."
            );
        }

        const domain = email.split("@")[1].toLowerCase();

        if (!allowedDomains.includes(domain)) {
            return showError(
                "#email",
                "#emailError",
                "Invalid email domain. Use Gmail, Yahoo, Outlook or another approved domain."
            );
        }

        return showSuccess("#email", "#emailError");
    }

    // Phone number validation
    function validatePhone() {

        const phone = $("#phone").val();

        if (phone === "") {
            return showError(
                "#phone",
                "#phoneError",
                "Phone number is required."
            );
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return showError(
                "#phone",
                "#phoneError",
                "Phone number must contain exactly 10 digits."
            );
        }

        return showSuccess("#phone", "#phoneError");
    }

    // Calculate age
    function calculateAge(dob) {

        const parts = dob.split("-").map(Number);

        const birthYear = parts[0];
        const birthMonth = parts[1];
        const birthDay = parts[2];

        const currentDate = new Date();

        let age = currentDate.getFullYear() - birthYear;

        const monthDifference =
            currentDate.getMonth() + 1 - birthMonth;

        if (
            monthDifference < 0 ||
            (
                monthDifference === 0 &&
                currentDate.getDate() < birthDay
            )
        ) {
            age--;
        }

        return age;
    }

    // Date of birth validation
    function validateDOB() {

        const dob = $("#dob").val();

        $("#ageDisplay").text("");

        if (dob === "") {
            return showError(
                "#dob",
                "#dobError",
                "Date of birth is required."
            );
        }

        const age = calculateAge(dob);

        if (age < 0) {
            return showError(
                "#dob",
                "#dobError",
                "Date of birth cannot be in the future."
            );
        }

        if (age < 18 || dob > maxDate) {
            return showError(
                "#dob",
                "#dobError",
                "You must be at least 18 years old to register."
            );
        }

        $("#ageDisplay").text("Your age: " + age + " years");

        return showSuccess("#dob", "#dobError");
    }

    // Gender validation
    function validateGender() {

        const gender = $("input[name='gender']:checked").val();

        if (!gender) {
            $("#genderError").text("Please select your gender.");
            return false;
        }

        $("#genderError").text("");
        return true;
    }

    // Course validation
    function validateCourse() {

        if ($("#course").val() === "") {
            return showError(
                "#course",
                "#courseError",
                "Please select a course."
            );
        }

        return showSuccess("#course", "#courseError");
    }

    // Address validation
    function validateAddress() {

        const address = $("#address").val().trim();

        if (address.length < 10 || address.length > 250) {
            return showError(
                "#address",
                "#addressError",
                "Address must contain 10-250 characters."
            );
        }

        return showSuccess("#address", "#addressError");
    }

    // Real-time name validation
    $("#fullname").on("input", function () {
        validateName();
    });

    // Real-time email validation
    $("#email").on("input blur", function () {
        validateEmail();
    });

    // Restrict phone number to digits and maximum 10 characters
    $("#phone").on("input", function () {

        this.value = this.value
            .replace(/[^0-9]/g, "")
            .slice(0, 10);

        validatePhone();
    });

    // Reject pasted phone numbers that are not exactly 10 digits
    $("#phone").on("paste", function (event) {

        const clipboard = event.originalEvent.clipboardData;

        if (!clipboard) {
            return;
        }

        const pastedValue = clipboard.getData("text");

        if (!/^[0-9]{10}$/.test(pastedValue)) {

            event.preventDefault();

            showError(
                "#phone",
                "#phoneError",
                "Paste a phone number containing exactly 10 digits."
            );
        }
    });

    // Date of birth validation
    $("#dob").on("change input", function () {
        validateDOB();
    });

    // Gender validation
    $("input[name='gender']").on("change", function () {
        validateGender();
    });

    // Course validation
    $("#course").on("change", function () {
        validateCourse();
    });

    // Address character counter
    $("#address").on("input", function () {

        $("#charCount").text(
            this.value.length + " / 250 characters"
        );

        validateAddress();
    });

    // Form submission
    $("#registrationForm").on("submit", function (event) {

        const nameValid = validateName();
        const emailValid = validateEmail();
        const phoneValid = validatePhone();
        const dobValid = validateDOB();
        const genderValid = validateGender();
        const courseValid = validateCourse();
        const addressValid = validateAddress();

        if (
            !nameValid ||
            !emailValid ||
            !phoneValid ||
            !dobValid ||
            !genderValid ||
            !courseValid ||
            !addressValid
        ) {

            event.preventDefault();

            const firstInvalid = $(".invalid").first();

            if (firstInvalid.length) {

                $("html, body").animate({
                    scrollTop: firstInvalid.offset().top - 100
                }, 400);

                firstInvalid.focus();

            } else if (!genderValid) {

                $("input[name='gender']").first().focus();
            }

            return;
        }

        $("#submitBtn")
            .text("Submitting Application...")
            .prop("disabled", true);
    });

    // Reset form
    $("#registrationForm").on("reset", function () {

        $(".error").text("");

        $("input, select, textarea")
            .removeClass("valid invalid");

        $("#ageDisplay").text("");
        $("#charCount").text("0 / 250 characters");

        $("#submitBtn")
            .text("Submit Application")
            .prop("disabled", false);
    });

    // Restore submit button when navigating back
    $(window).on("pageshow", function () {

        $("#submitBtn")
            .text("Submit Application")
            .prop("disabled", false);
    });

});
