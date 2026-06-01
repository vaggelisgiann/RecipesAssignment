<?php
require 'db_connect.php';
header('Content-Type: application/json; charset=utf-8');

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['username']) || !isset($data['email']) || !isset($data['password'])) {
    echo json_encode(["success" => false, "message" => "Please fill in all fields."]);
    exit;
}

$username = mysqli_real_escape_string($conn, $data['username']);
$email = mysqli_real_escape_string($conn, $data['email']);
$password = password_hash($data['password'], PASSWORD_BCRYPT);

$check = mysqli_query($conn, "SELECT id FROM users WHERE username='$username' OR email='$email'");
if (mysqli_num_rows($check) > 0) {
    echo json_encode(["success" => false, "message" => "Username or Email already exists."]);
    exit;
}

$sql = "INSERT INTO users (username, email, password) VALUES ('$username', '$email', '$password')";
if (mysqli_query($conn, $sql)) {
    echo json_encode(["success" => true, "message" => "Registration completed successfully!"]);
} else {
    echo json_encode(["success" => false, "message" => "Error during registration."]);
}
?>