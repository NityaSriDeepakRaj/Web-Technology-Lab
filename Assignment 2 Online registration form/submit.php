
<?php

date_default_timezone_set("Asia/Kolkata");

// Prevent direct access without form submission
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Location: index.html");
    exit();
}

// Safely retrieve submitted values
function getInput($key) {

    return isset($_POST[$key]) && is_string($_POST[$key])
        ? trim($_POST[$key])
        : "";
}

// Prevent HTML injection and XSS
function clean($value) {

    return htmlspecialchars(
        $value,
        ENT_QUOTES | ENT_SUBSTITUTE,
        "UTF-8"
    );
}

// Retrieve form data
$name = getInput("fullname");
$email = getInput("email");
$phone = getInput("phone");
$dob = getInput("dob");
$gender = getInput("gender");
$course = getInput("course");
$address = getInput("address");

// Approved email domains
$allowedDomains = [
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

// Valid gender options
$validGenders = [
    "Male",
    "Female",
    "Other"
];

// Valid course options
$validCourses = [
    "Computer Science",
    "Information Science",
    "Electronics and Communication",
    "Mechanical Engineering",
    "Civil Engineering"
];

// Store validation errors
$errors = [];

// Full name validation
if (!preg_match("/^[A-Za-z ]{3,50}$/D", $name)) {

    $errors[] =
        "Full name must contain only letters and spaces (3-50 characters).";
}

// Email validation
if (
    strlen($email) > 254 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL)
) {

    $errors[] = "Please enter a valid email address.";

} else {

    $domain = strtolower(
        substr(strrchr($email, "@"), 1)
    );

    if (!in_array($domain, $allowedDomains, true)) {

        $errors[] =
            "Email domain is not accepted. Use Gmail, Yahoo, Outlook or another approved domain.";
    }
}

// Phone number validation
if (!preg_match("/^[0-9]{10}$/D", $phone)) {

    $errors[] =
        "Phone number must contain exactly 10 digits.";
}

// Date of birth and age validation
$age = 0;
$formattedDate = "";

$birthDate = DateTime::createFromFormat("!Y-m-d", $dob);
$today = new DateTime("today");

if (
    !$birthDate ||
    $birthDate->format("Y-m-d") !== $dob ||
    $birthDate > $today
) {

    $errors[] = "Please enter a valid date of birth.";

} else {

    $age = $birthDate->diff($today)->y;

    if ($age < 18) {

        $errors[] =
            "You must be at least 18 years old to register.";
    }

    $formattedDate = $birthDate->format("d-m-Y");
}

// Gender validation
if (!in_array($gender, $validGenders, true)) {

    $errors[] = "Please select a valid gender.";
}

// Course validation
if (!in_array($course, $validCourses, true)) {

    $errors[] = "Please select a valid course.";
}

// Address validation
$addressLength = function_exists("mb_strlen")
    ? mb_strlen($address, "UTF-8")
    : preg_match_all("/./us", $address);

if (
    $addressLength === false ||
    $addressLength < 10 ||
    $addressLength > 250
) {

    $errors[] =
        "Address must contain between 10 and 250 characters.";
}

// Check registration status
$success = empty($errors);

if (!$success) {
    http_response_code(400);
}

?>

<!DOCTYPE html>
<html lang="en">
<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <title>
        <?php echo $success
            ? "Registration Successful"
            : "Registration Failed"; ?>
    </title>

    <link rel="stylesheet" href="style.css">

</head>
<body>

<div class="container">

    <?php if ($success): ?>

        <!-- Success Message -->

        <div class="success-icon">
            &#10003;
        </div>

        <h1 class="success-title">
            Registration Successful!
        </h1>

        <p class="success-text">
            Congratulations, <?php echo clean($name); ?>!
            Your application has been submitted successfully.
        </p>

        <!-- Submitted Information -->

        <div class="details">

            <h2>Application Details</h2>

            <div class="detail-row">
                <strong>Full Name</strong>
                <span><?php echo clean($name); ?></span>
            </div>

            <div class="detail-row">
                <strong>Email Address</strong>
                <span><?php echo clean($email); ?></span>
            </div>

            <div class="detail-row">
                <strong>Phone Number</strong>
                <span><?php echo clean($phone); ?></span>
            </div>

            <div class="detail-row">
                <strong>Date of Birth</strong>
                <span><?php echo clean($formattedDate); ?></span>
            </div>

            <div class="detail-row">
                <strong>Age</strong>
                <span><?php echo $age; ?> Years</span>
            </div>

            <div class="detail-row">
                <strong>Gender</strong>
                <span><?php echo clean($gender); ?></span>
            </div>

            <div class="detail-row">
                <strong>Selected Course</strong>
                <span><?php echo clean($course); ?></span>
            </div>

            <div class="detail-row">
                <strong>Address</strong>
                <span>
                    <?php echo nl2br(clean($address)); ?>
                </span>
            </div>

            <div class="detail-row">
                <strong>Submission Date</strong>
                <span>
                    <?php echo date("d-m-Y, h:i A"); ?>
                </span>
            </div>

        </div>

        <div class="button-group">

            <button class="print-btn"
                    onclick="window.print()">
                Print Application
            </button>

            <a href="index.html" class="back-btn">
                Register Another Student
            </a>

        </div>

    <?php else: ?>

        <!-- Error Message -->

        <div class="failure-icon">
            &#10007;
        </div>

        <h1 class="failure-title">
            Registration Failed!
        </h1>

        <p class="success-text">
            Please correct the following errors and try again.
        </p>

        <ul class="error-list">

            <?php foreach ($errors as $error): ?>

                <li><?php echo clean($error); ?></li>

            <?php endforeach; ?>

        </ul>

        <a href="index.html" class="back-btn">
            Return to Registration Form
        </a>

    <?php endif; ?>

</div>

</body>
</html>
